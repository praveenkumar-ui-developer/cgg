import jwt from 'jsonwebtoken'
export const verify=(req,res,next)=>{
    let t=req.cookies.token
    let user=req.header.authorization
    if(!user && !user.startsWith("Bearer")){
        return res.status(400).json({
            message:'invalid token or expaired'
        })
    }

    // {authorization:'Bearer 327r6zfsdbd'}
   let valid= jwt.sign(
            t,'praveen123'
    )
    if(!valid){
        return res.send('not valid user')
    }
    next()
}