import express from 'express'
import type{Request, Response, NextFunction} from 'express'
const app = express()
import router from './modules/routes'
import chalk from 'chalk'
import { IError } from './utils/errors/types'
import { DBConnection } from './DB/config/connectDB'
import { initialize } from './modules/gateway/gateway'
import cors  from 'cors'

const bootstrap = async () => {
    const port = process.env.PORT || 5000
    app.use(cors())
    app.use(express.json())
    app.use('/api/v1', router)
    DBConnection()

    app.use((err: IError, req: Request, res: Response, next: NextFunction) => {
        res.status(err.statusCode || 500).json({msg: err.message, cause: err.cause || 500})
    })

    const server = app.listen(port, () => {
        console.log(chalk.yellow('Server running on port => ', port))
    })

    initialize(server)
}

export default bootstrap