import chalk from "chalk"
import mongoose from "mongoose"

export const DBConnection = async () => {
    await mongoose.connect(process.env.DB_URL as string)
    .then(() =>
        console.log(chalk.yellow("DataBase Connected Successfully"))
    ).catch((err) => {
        console.log(chalk.red("DB Error => ", err))
    })
}