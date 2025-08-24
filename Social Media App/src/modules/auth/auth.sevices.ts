import type { Request,Response } from "express";
import { ApplicationError } from "./../../utils/response/error.response";
import { IConfimEmailtype, ISignuptype } from "./auth.dto";
import { userModel } from "../../DB/models/user.model";


import bcrypt from "bcrypt";
import { customAlphabet, nanoid } from "nanoid";
import { emailEvent } from "../../utils/events/email.event";
import CryptoJS from 'crypto-js';






class AuthenticationService{
    constructor(){

  
    }




signup= async (req:Request,res:Response)=> {


const {username,password,email}:ISignuptype=req.body
const check =await userModel.findOne({email})

if (check) {
    throw new ApplicationError("email exists",409)
}
const custom=customAlphabet("1234567890",5)
const sentOtp=custom()
console.log(sentOtp);

const subject:string="confirmation email"
emailEvent.emit("sendEmail",{email,sentOtp,subject})
const otp =bcrypt.hashSync(sentOtp,10);




const hashedPassword=  bcrypt.hashSync(password,10)

const user =await userModel.create({...req.body,password:hashedPassword,otp})


    if (user) {
    return res.status(201).json({message:"signedup",data:{username,password,email}})
    }


}
 confirmEmail = async (req: Request, res: Response) => {
  const { email, otp }: IConfimEmailtype = req.body;




    const user = await userModel.findOne( {email} );


    if (!user || !bcrypt.compareSync(otp, user?.otp)) {
      throw new ApplicationError('Invalid email or OTP', 400);
    }

    if (user?.confirmEmail) {
      return res.status(200).json({ message: 'Email already confirmed' });
    }

    await userModel.updateOne({ email }, { confirmEmail: true });

    return res.status(200).json({ message: 'Email confirmed' });

};
 login = async (req: Request, res: Response): Promise<Response> => {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email });

  if (!user || !bcrypt.compareSync(password, user.password) || !user.confirmEmail) {
    throw new ApplicationError('Invalid email or password or email not confirmed', 400);
  }
    const payload = JSON.stringify({
    userId: user._id,
    email: user.email,
    timestamp: Date.now(),
  });

  const accessToken = CryptoJS.AES.encrypt(payload, "mina").toString();
  const refreshToken = CryptoJS.AES.encrypt(payload, "min").toString();

  return res.status(200).json({message:"Logged in successfully",accessToken,refreshToken,});
}
}
export default new AuthenticationService()