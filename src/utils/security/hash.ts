import bcrypt from 'bcrypt'


export const hash = async (plainText: string): Promise<string> => {
    return bcrypt.hash(plainText, 10)
}

export const compare = async (plainText: string, hash: string): Promise<boolean> => {
    return await bcrypt.compare(plainText, hash)
}