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
            statuscode: 200,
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
        const { college_name } = req.body;

        if (!college_name) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "College name is required"
            });
        }

        const query = `
            SELECT
                ROW_NUMBER() OVER (ORDER BY s.full_name ASC) AS sno,

                -- Student details
                s.student_id,
                s.full_name,
                s.personal_email,
                s.email,
                s.phone,
                s.college_name,

                -- college_id is used as registration_number
                s.college_id AS registration_number,

                s.specialization,
                s.preferred_role,
                s.current_year,
                s.graduation_year,
                s.native_place,
                s.father_name,
                s.address,
                s.father_phone,
                s.father_occupation,
                s.family_annual_income,
                s.siblings_count,
                s.post_btech_plan,
                s.higher_studies_destination,
                s.preferred_countries,

                -- Latest exam attempt
                a.attempt_id,
                a.assessment_id,
                a.status AS exam_status,
                a.total_marks,
                a.correct_answers,
                a.incorrect_answers,
                a.unanswered_answers,
                a.answered_answers,

                a.aptitude_score,
                a.technical_score,
                a.percentage AS overall_percentage,

                a.time_spent_minutes,
                a.is_qualified,

                -- Exam result
                CASE
                    WHEN a.attempt_id IS NULL THEN 'Not Attempted'
                    WHEN a.is_qualified = true  AND a.status = 'SUBMITTED' THEN 'Pass'
                    WHEN a.is_qualified = false  AND a.status = 'IN_PROGRESS' THEN 'Not Submitted'
                    ELSE 'Fail'
                END AS result,

                a.section_results,
                a.started_at,
                a.submitted_at

            FROM tbl_internship_students s

            LEFT JOIN LATERAL (
                SELECT *
                FROM tbl_internship_assessment_attempts
                WHERE student_id = s.student_id
                ORDER BY started_at DESC, attempt_id DESC
                LIMIT 1
            ) a ON true

            WHERE LOWER(TRIM(s.college_name)) =
                  LOWER(TRIM($1))

            ORDER BY s.full_name ASC
        `;

        const result = await pool.query(query, [college_name]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "No students found for this college"
            });
        }

        const students = result.rows.map((student, index) => ({
            ...student,
            sno: index + 1,

            total_marks: student.total_marks === null
                ? null : Number(student.total_marks),

            aptitude_score: student.aptitude_score === null
                ? null : Number(student.aptitude_score),

            technical_score: student.technical_score === null
                ? null : Number(student.technical_score),

            overall_percentage: student.overall_percentage === null
                ? null : Number(student.overall_percentage),

            family_annual_income: student.family_annual_income === null
                ? null : Number(student.family_annual_income)
        }));

        return res.status(200).json({
            statusCode: 200,
            success: true,
            message: "College students and exam details fetched successfully",
            data: {
                college_name: result.rows[0].college_name,
                total_students: students.length,
                students
            }
        });

    } catch (error) {
        next(error);
    }
};
