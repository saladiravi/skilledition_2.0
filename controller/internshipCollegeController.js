const pool = require("../config/db");

exports.createCollege = async (req, res) => {
  try {
    const college_name = req.body.college_name?.trim();

    if (!college_name) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: "College name is required",
      });
    }

    const existingCollege = await pool.query(
      `SELECT college_id FROM tbl_colleges WHERE LOWER(college_name) = LOWER($1)`,
      [college_name]
    );

    if (existingCollege.rows.length > 0) {
      return res.status(409).json({
        success: false,
        statusCode: 409,
        message: "College already exists",
      });
    }

    const result = await pool.query(
      `INSERT INTO tbl_colleges (college_name)
       VALUES ($1)
       RETURNING *`,
      [college_name]
    );

    return res.status(201).json({
      success: true,
      statusCode: 201,
      message: "College created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Create college error:", error);

    return res.status(500).json({
      success: false,
      statusCode: 500,
      message: "Internal server error",
    });
  }
};

exports.getColleges = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT college_id, college_name
       FROM tbl_colleges
       WHERE status = 'ACTIVE'
       ORDER BY college_name ASC`
    );

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Colleges fetched successfully",
      data: result.rows,
    });
  } catch (error) {
    console.error("Get colleges error:", error);

    return res.status(500).json({
      success: false,
      statusCode: 500,
      message: "Internal server error",
    });
  }
};