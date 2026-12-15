const pool = require("../config/db");

exports.getDashboard = async (req, res, next) => {
    try {
        // Get total colleges and students
        const dashboardQuery = `
            SELECT
                COUNT(DISTINCT college_name) AS total_colleges,
                COUNT(*) AS total_students
            FROM tbl_internship_students
        `;

        const dashboardResult = await pool.query(dashboardQuery);

        // Get college-wise student count
        const collegesQuery = `
            SELECT
                college_name,
                COUNT(*) AS total_students
            FROM tbl_internship_students
            GROUP BY college_name
            ORDER BY college_name ASC
        `;

        const collegesResult = await pool.query(collegesQuery);

        res.status(200).json({
            statuscode:200,
            success: true,
            message: "Internship exam dashboard fetched successfully",
            data: {
                total_colleges: Number(dashboardResult.rows[0].total_colleges),
                total_students: Number(dashboardResult.rows[0].total_students),
                colleges: collegesResult.rows.map((college) => ({
                    college_name: college.college_name,
                    total_students: Number(college.total_students)
                }))
            }
        });

    } catch (error) {
         return res.status(500).json({
      statusCode: 500,
      message: "Internal Server Error",
    });
    }
};


exports.getCollegeStudents = async (req, res, next) => {
    try {
        const { college_name } = req.query;

        if (!college_name) {
            return res.status(400).json({
                statusCode:400,
                success: false,
                message: "College name is required"
            });
        }

        const query = `
            SELECT
                s.student_id,
                s.full_name,
                s.email,
                s.phone,
                s.college_name,
                s.current_year,
                s.graduation_year,
                s.specialization,
                s.created_at,

                COUNT(a.attempt_id) AS total_attempts,

                COALESCE(
                    JSONB_AGG(
                        JSONB_BUILD_OBJECT(
                            'attempt_id', a.attempt_id,
                            'assessment_id', a.assessment_id,
                            'status', a.status,
                            'started_at', a.started_at,
                            'submitted_at', a.submitted_at,
                            'total_marks', a.total_marks,
                            'correct_answers', a.correct_answers,
                            'incorrect_answers', a.incorrect_answers,
                            'unanswered_answers', a.unanswered_answers,
                            'answered_answers', a.answered_answers,
                            'percentage', a.percentage,
                            'aptitude_score', a.aptitude_score,
                            'technical_score', a.technical_score,
                            'time_spent_minutes', a.time_spent_minutes,
                            'is_qualified', a.is_qualified,
                            'section_results', a.section_results
                        )
                        ORDER BY a.started_at DESC
                    ) FILTER (WHERE a.attempt_id IS NOT NULL),
                    '[]'::JSONB
                ) AS exam_details

            FROM tbl_internship_students s

            LEFT JOIN tbl_internship_assessment_attempts a
                ON s.student_id = a.student_id

            WHERE LOWER(TRIM(s.college_name)) = LOWER(TRIM($1))

            GROUP BY s.student_id

            ORDER BY s.full_name ASC
        `;

        const result = await pool.query(query, [college_name]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No students found for this college"
            });
        }

        const students = result.rows.map(student => ({
            ...student,
            total_attempts: Number(student.total_attempts)
        }));

        res.status(200).json({
            statuscode:200,
            success: true,
            message: "College students and exam details fetched successfully",
            data: {
                college_name: result.rows[0].college_name,
                total_students: students.length,
                students
            }
        });

    } catch (error) {
        return res.status(500).json({
      statusCode: 500,
      message: "Internal Server Error",
    });
    }
};