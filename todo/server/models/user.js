import { pool } from '../helper/db.js'

const signUp = async (email, hashedPassword) => {
    return await pool.query('INSERT INTO account (email, password) VALUES ($1, $2) RETURNING id, email', [email, hashedPassword])
}

const signIn = async (email) => {
    return await pool.query('SELECT id, email, password FROM account WHERE email=$1', [email])
}

export {signIn, signUp}