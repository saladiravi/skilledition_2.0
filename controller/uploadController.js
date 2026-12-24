const crypto = require("crypto");
const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const s3 = require("../config/aws");

exports.getFileUrl = async (filePath) => {
  if (!filePath) return null;

  const command = new GetObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: filePath,
  });

  return await getSignedUrl(s3, command, {
    expiresIn: 3600,
  });
};

exports.generateUploadUrl = async (req, res) => {
  try {
    const { file_name, content_type } = req.body;

    const allowedTypes = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };

    if (
      typeof file_name !== "string" ||
      !file_name.trim() ||
      typeof content_type !== "string" ||
      !allowedTypes[content_type]
    ) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: "Valid file name and image content type are required",
      });
    }

    const filePath = `partners/${crypto.randomUUID()}.${allowedTypes[content_type]}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: filePath,
      ContentType: content_type,
    });

    const uploadUrl = await getSignedUrl(s3, command, {
      expiresIn: 300,
    });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Upload URL generated successfully",
      data: {
        upload_url: uploadUrl,
        file_path: filePath,
      },
    });

  } catch (error) {
    console.error("Generate upload URL error:", error);

    return res.status(500).json({
      success: false,
      statusCode: 500,
      message: "Internal server error",
    });
  }
};
