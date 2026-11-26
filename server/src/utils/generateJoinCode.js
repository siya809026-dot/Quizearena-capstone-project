import crypto from "crypto";

const generateJoinCode = () => {
  return crypto.randomBytes(4)
    .toString("hex")
    .substring(0, 6)
    .toUpperCase();
};

export default generateJoinCode;
