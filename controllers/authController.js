const transport = require("../middlewares/sendMail");
const { signupSchema, signinSchema, acceptCodeSchema, changePasswordSchema } = require("../middlewares/validator");
const User = require("../models/usersModel");
const { doHash, doHashValidation, hmacProcess } = require("../utils/hashing");
const jwt = require("jsonwebtoken");

exports.signup = async (req, res) => {
  const { email, password } = req.body;
  try {
    const { error } = signupSchema.validate({ email, password });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    if (await User.exists({ email })) {
      return res.status(409).json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await doHash(password, 12);
    const newUser = await User.create({ email, password: hashedPassword });
    newUser.password = undefined;

    return res
      .status(201)
      .json({ success: true, message: "Account created successfully", user: newUser });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.signin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const { error } = signinSchema.validate({ email, password });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const user = await User.findOne({ email }).select("+password +verified");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const isMatch = await doHashValidation(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, verified: user.verified },
      process.env.TOKEN_SECRET,
      { expiresIn: "8h" }
    );

    res
      .cookie("Authorization", "Bearer " + token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 8 * 60 * 60 * 1000,
      })
      .json({ success: true, token, message: "Logged in successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.signout = (req, res) => {
  res.clearCookie("Authorization");
  res.json({ success: true, message: "Logged out" });
};

exports.sendVerificationCode = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (user.verified) {
      return res.status(400).json({ success: false, message: "Already verified" });
    }

    // generate 6‐digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // send via mail
    const info = await transport.sendMail({
      from: process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
      to: email,
      subject: "Your verification code",
      html: `<h1>${code}</h1>`,
    });

    if (!info.accepted.includes(email)) {
      return res.status(500).json({ success: false, message: "Failed to send code" });
    }

    // store HMAC of code + timestamp
    user.verificationCode = hmacProcess(code, process.env.HMAC_SECRET);
    user.verificationCodeExpiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes
    await user.save();

    return res.json({ success: true, message: "Verification code sent" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.verifyVerificationCode = async (req, res) => {
  const { email, code: providedCode } = req.body;
  try {
    const { error } = acceptCodeSchema.validate({ email, providedCode });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const user = await User.findOne({ email }).select(
      "+verificationCode +verificationCodeExpiresAt +verified"
    );
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (user.verified) {
      return res.status(400).json({ success: false, message: "Already verified" });
    }
    if (Date.now() > user.verificationCodeExpiresAt) {
      return res.status(400).json({ success: false, message: "Code has expired" });
    }

    const expectedHmac = hmacProcess(providedCode, process.env.HMAC_SECRET);
    if (expectedHmac !== user.verificationCode) {
      return res.status(401).json({ success: false, message: "Invalid code" });
    }

    user.verified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpiresAt = undefined;
    await user.save();

    return res.json({ success: true, message: "Email verified successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.changePassword = async (req, res) => {
    const {userId, verified} = req.user;  
    const {oldPassword, newPassword} = req.body
    try {
        const { error } = changePasswordSchema.validate({ newPassword, oldPassword });
        if (error) {
        return res.status(400).json({ success: false, message: error.details[0].message });
        }
        const user = await User.findOne({ _id:userId }).select('+password');
        if(!user){
            return res.status(400).json({ success: false, message: 'User does not exists' });
        }
        const result = await doHashValidation(oldPassword, existingUser.password);
        if(!result) {
            return res.status(200).json({ success: false, message: 'invalid credential' });
        }
        const hashedPassword = await doHash(newPassword,12)
        user.password = hashedPassword;
        await existingUser.save();
        return res.status(200).json({ success: true, message: 'Password updated!!' });
;    } catch (error) {
        console.log(error);
    } 
};
