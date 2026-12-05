import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import { DatabasePGlite } from './database-pglite.js';
const PORT = process.env.PORT || 3000
const app = express()

const database = new DatabasePGlite();

app.use(cors({
    origin: ["http://localhost:5500", "http://127.0.0.1:5500"]
}))
app.use(express.json())

//CRUD

app.post('/gestao', async (request, response) => {

    if (!request.body) {
        return response.status(404).send("body vazio")
    }

    const { name, dateOffBirth, sex, weight, height, nationality } = request.body

    await database.create({
        name,
        dateOffBirth,
        sex,
        weight,
        height,
        nationality
    }
    )

    return response.status(201).json({ message: "cliente criado com sucesso!" })
})

app.get('/gestao', async (request, response) => {

    const search = request.query.search
    const clientes = await database.list(search)

    if (!clientes) {
        response.status(404).send("cliente não encontrado")
    }

    return response.status(200).json(clientes)
})

app.put('/gestao/:id', async (request, response) => {

    const clientId = request.params.id
    const { name, dateOffBirth, sex, weight, height, nationality } = request.body


    await database.update(clientId, {

        name,
        dateOffBirth,
        sex,
        weight,
        height,
        nationality

    })

    return response.status(204).json()
})

app.delete('/gestao/:id', async (request, response) => {

    const clientId = request.params.id

    if (!clientId) {
        response.status(404).send("Nenhum client encontrado")
    }

    await database.delete(clientId)

    response.status(204).json("Cleinte deletado da base de dados")
})

app.listen(PORT, () => { console.log("server rodando na porta " + PORT) })
