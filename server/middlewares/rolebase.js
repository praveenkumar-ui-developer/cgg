
export const rolebase=(...roles)=>{

    (req,res,nex)=>{

        let role=req.body.role
        if(roles.include(role)){
            next()
        }
        else return res.send('not allowed')
    }
}