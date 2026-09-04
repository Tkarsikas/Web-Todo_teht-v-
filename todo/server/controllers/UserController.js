import { signIn } from '../models/user.js'
import { ApiError } from '../helper/apiError.js'
import { compare } from 'bcrypt'
import jwt from 'jsonwebtoken'


const { sign } = jwt
const signin = async (req, res, next) => {
    try{
        const email = req.body.user?.email?.trim().toLowerCase()
        const password = req.body.user?.password

        if(!email || !password){
            return next(new ApiError('Email and password are required', 400))
        }

        const result = await signIn(email)
        const dbUser = result.rows[0]
        if(!dbUser || !(await compare(password, dbUser.password))){
            return next(new ApiError('Invalid email or password', 401))
        }

        const token = sign(
            { userId: dbUser.id, email: dbUser.email},
            process.env.JWT_SECRET_KEY,
            { expiresIn: '1h'}
        )
        return res.status(200).json({ id: dbUser.id, email: dbUser.email, token })
    } catch (error){
        return next(error)
    }

}

export { signin }