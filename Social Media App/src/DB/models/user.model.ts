import { model ,Schema} from "mongoose";



export const userModel= model("users",new Schema({
    username:{type:String,required:true},
    email:{type:String,required:true},
    password:{type:String,required:true},
    otp:{type:String,required:true},
    confirmEmail:{type:Boolean,default:false},


}))