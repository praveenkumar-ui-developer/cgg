import { User } from "../model/usersSchema.js";


export const singleuser=async(req,res)=>{
     // let user=await User.find()
     
     res.send('user')
}

export const deletebyid =(req,res)=>{
     let user = User.findByIdAndDelete(req.params.id)
     res.send("User Deleted Successfully ")

}
export const newuser=async(req,res)=>{
     // let user=await User.insertOne(req.body)
     res.send('added')
}


