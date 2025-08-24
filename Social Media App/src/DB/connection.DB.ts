import mongoose from "mongoose";

export const connectionn=()=>{
      mongoose.connect("mongodb://localhost:27017/social_app").then(()=>console.log("connected")
    ).catch(()=>console.log("can't connect"))


}
