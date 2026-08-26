import express from 'express'
import cors from 'cors'
import pg from 'pg'
import dotenv from 'dotenv'
dotenv.config({ path: "../.env" })

const port = 3001
const { Pool } = pg
const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended: false}))

const openDb = () => {
    const pool = new Pool({
        user: 'postgres',
        host: 'localhost',
        database: 'todo',
        password: process.env.PASSWORD,
        port: 5432
    })
    return pool
}


app.get('/tasks', (req, res) => {
    const pool = openDb()
    pool.query('SELECT * FROM task', (err, result) => {
        if(err){
            console.error('Failed to fetch tasks:', err.message)
            return res.status(500).json({error: 'Internal server error'})
        }
        res.status(200).json(result.rows)
    })
})

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`)
})