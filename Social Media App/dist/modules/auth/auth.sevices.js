"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const error_response_1 = require("./../../utils/response/error.response");
const user_model_1 = require("../../DB/models/user.model");
const bcrypt_1 = __importDefault(require("bcrypt"));
const nanoid_1 = require("nanoid");
const email_event_1 = require("../../utils/events/email.event");
const crypto_js_1 = __importDefault(require("crypto-js"));
class AuthenticationService {
    constructor() {
    }
    signup = async (req, res) => {
        const { username, password, email } = req.body;
        const check = await user_model_1.userModel.findOne({ email });
        if (check) {
            throw new error_response_1.ApplicationError("email exists", 409);
        }
        const custom = (0, nanoid_1.customAlphabet)("1234567890", 5);
        const sentOtp = custom();
        console.log(sentOtp);
        const subject = "confirmation email";
        email_event_1.emailEvent.emit("sendEmail", { email, sentOtp, subject });
        const otp = bcrypt_1.default.hashSync(sentOtp, 10);
        const hashedPassword = bcrypt_1.default.hashSync(password, 10);
        const user = await user_model_1.userModel.create({ ...req.body, password: hashedPassword, otp });
        if (user) {
            return res.status(201).json({ message: "signedup", data: { username, password, email } });
        }
    };
    confirmEmail = async (req, res) => {
        const { email, otp } = req.body;
        const user = await user_model_1.userModel.findOne({ email });
        if (!user || !bcrypt_1.default.compareSync(otp, user?.otp)) {
            throw new error_response_1.ApplicationError('Invalid email or OTP', 400);
        }
        if (user?.confirmEmail) {
            return res.status(200).json({ message: 'Email already confirmed' });
        }
        await user_model_1.userModel.updateOne({ email }, { confirmEmail: true });
        return res.status(200).json({ message: 'Email confirmed' });
    };
    login = async (req, res) => {
        const { email, password } = req.body;
        const user = await user_model_1.userModel.findOne({ email });
        if (!user || !bcrypt_1.default.compareSync(password, user.password) || !user.confirmEmail) {
            throw new error_response_1.ApplicationError('Invalid email or password or email not confirmed', 400);
        }
        const payload = JSON.stringify({
            userId: user._id,
            email: user.email,
            timestamp: Date.now(),
        });
        const accessToken = crypto_js_1.default.AES.encrypt(payload, "mina").toString();
        const refreshToken = crypto_js_1.default.AES.encrypt(payload, "min").toString();
        return res.status(200).json({ message: "Logged in successfully", accessToken, refreshToken, });
    };
}
exports.default = new AuthenticationService();
