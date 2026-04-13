const pdf = require("pdf-parse");
const mammoth = require("mammoth");

/**
 * Extracts plain text from a resume buffer based on its MIME type.
 * @param {Buffer} buffer - The file content buffer.
 * @param {string} mimeType - The MIME type of the file.
 * @returns {Promise<string>} - The extracted text.
 */
async function extractTextFromResume(buffer, mimeType) {
  try {
    if (mimeType === "application/pdf") {
      const data = await pdf(buffer);
      return data.text || "";
    } else if (
      mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value || "";
    }
  } catch (error) {
    console.error("Error extracting text from resume:", error);
  }
  return "";
}

/**
 * Calculates a match score between resume text and required skills.
 * @param {string} resumeText - The extracted text from the resume.
 * @param {string[]} requiredSkills - Array of skill strings.
 * @returns {number} - Percentage score (0-100).
 */
function calculateMatchScore(resumeText, requiredSkills) {
  if (!Array.isArray(requiredSkills) || requiredSkills.length === 0) {
    return 100;
  }
  if (!resumeText) {
    return 0;
  }

  const normalizedText = resumeText.toLowerCase();
  let matches = 0;

  requiredSkills.forEach((skill) => {
    if (!skill) return;
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Use word boundaries for better accuracy
    const regex = new RegExp(`\\b${escapedSkill}\\b`, "i");
    if (regex.test(normalizedText)) {
      matches++;
    }
  });

  return Math.round((matches / requiredSkills.length) * 100);
}

module.exports = {
  extractTextFromResume,
  calculateMatchScore,
};
