import { Register } from "../model/Register.js"
import jwt from 'jsonwebtoken'
export const register=async(req,res)=>{
  const {name,email,password} = req.body

  let user= await Register.find(email)
  if(user){
    return res.status(400).json({
        message:'user already existed'
    })}

    let pass=bcrypt.hash(password,10)
    let newuser=await Register.create({name,email,password:pass})

    res.send('user created successfully',newuser)

}

export const login=async(req,res)=>{
    const {email,password}=req.body

    let user=Register.find(email)
    if(!user){
        return res.send('user not existed')
    }

    let match=  bcrypt.compare(
        password,user.password
    )

    if(!match){
        return res.send('passoword or email incorrect')
    }

    let token=jwt.sign({
        id:user._id,
        email:user.email
    },
    'praveen567',
    {expiresIn:'1h'}
    )
    res.cookie('token',token,{httpOnly:true})
    res.status(200).json({
        message:'user loggedin successfully',
    })
}


export const profile=(req,res)=>{
    res.send('welcome to the profile')
}