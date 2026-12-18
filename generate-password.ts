import bcrypt from "bcryptjs";

const generateHash = async () => {
    const password = "Admin@123456";

    const hash = await bcrypt.hash(password, 12);

    console.log(hash);
};

generateHash();