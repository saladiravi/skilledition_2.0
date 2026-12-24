const pool = require("../config/db");
const { getFileUrl } = require("./uploadController");

exports.getPartners = async (req, res) => {
  try {
    const statsQuery = `
      SELECT
        COUNT(*) FILTER (
          WHERE partner_type = 'HIRING_PARTNER'
        ) AS hiring_partners,
        COUNT(*) FILTER (
          WHERE partner_type = 'COLLEGE_PARTNER'
        ) AS college_partners,
        COUNT(*) FILTER (
          WHERE partner_type = 'COMPANY_PARTNER'
        ) AS company_partners
      FROM tbl_partners
      WHERE status = 'ACTIVE'
    `;

    const partnersQuery = `
      SELECT
        partner_id,
        partner_name,
        partner_type,
        partner_logo,
        description,
        website_url,
        display_order
      FROM tbl_partners
      WHERE status = 'ACTIVE'
      ORDER BY display_order ASC, partner_id ASC
    `;

    const [statsResult, partnersResult] = await Promise.all([
      pool.query(statsQuery),
      pool.query(partnersQuery),
    ]);

    const partners = await Promise.all(
      partnersResult.rows.map(async (partner) => ({
        ...partner,
        partner_logo: await getFileUrl(partner.partner_logo),
      }))
    );

    const hiringPartners = partners.filter(
      (partner) => partner.partner_type === "HIRING_PARTNER"
    );

    const collegePartners = partners.filter(
      (partner) => partner.partner_type === "COLLEGE_PARTNER"
    );

    const companyPartners = partners.filter(
      (partner) => partner.partner_type === "COMPANY_PARTNER"
    );

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Partners fetched successfully",
      data: {
        statistics: {
          hiring_partners: Number(statsResult.rows[0].hiring_partners),
          college_partners: Number(statsResult.rows[0].college_partners),
          company_partners: Number(statsResult.rows[0].company_partners),
          learners_trained: 9
        },
        hiring_partners: hiringPartners,
        college_partners: collegePartners,
        company_partners: companyPartners,
      },
    });
  } catch (error) {
    console.error("Get partners error:", error);

    return res.status(500).json({
      success: false,
      statusCode: 500,
      message: "Internal server error",
    });
  }
};

exports.createPartner = async (req, res) => {
  try {
    const {
      partner_name,
      partner_type,
      partner_logo,
      description,
      website_url,
      display_order,
    } = req.body || {};

    if (!partner_name || !partner_type || !partner_logo) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: "Partner name, type and logo are required",
      });
    }

    const allowedTypes = [
      "HIRING_PARTNER",
      "COLLEGE_PARTNER",
      "COMPANY_PARTNER",
    ];

    if (!allowedTypes.includes(partner_type)) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: "Invalid partner type",
      });
    }

    const result = await pool.query(
      `INSERT INTO tbl_partners (
        partner_name,
        partner_type,
        partner_logo,
        description,
        website_url,
        display_order,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, 'ACTIVE')
      RETURNING *`,
      [
        partner_name.trim(),
        partner_type,
        partner_logo,
        description || null,
        website_url || null,
        display_order || 1,
      ]
    );

    return res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Partner created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Create partner error:", error);

    return res.status(500).json({
      success: false,
      statusCode: 500,
      message: "Internal server error",
    });
  }
};

