import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import bcrypt from 'bcrypt'
import crypto from 'node:crypto';
import { DatabasePGlite } from './database-pglite.js';
import { databaseAdmin } from './admin-repository.js';
import { databaseTokens } from './tokens-repository.js';
import { messages } from '@electric-sql/pglite';
import { operacoesMiddleware } from "./middlewares.js"

const PORT = process.env.PORT || 3000
const app = express()

const clientesRepository = new DatabasePGlite();
const adminRepository = new databaseAdmin();
const tokensRepository = new databaseTokens();
const middlewares = new operacoesMiddleware();

app.use(cors({
    origin: ["http://localhost:5500", "http://127.0.0.1:5500"]
}))
app.use(express.json())

const gerarToken = () => {

    return crypto.randomBytes(32).toString('hex');

};

const gerarHashToken = (token) => {

    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
};


//clientes controller


app.post('/cliente',
    middlewares.autenticarToken,
    async (request, response) => {

        try {

            const {
                name,
                email,
                password,
                dateOffBirth,
                sex,
                weight,
                height,
                nationality
            } = request.body;

            if (!request.body || !name || !email || !password) {
                return response.status(400).json({
                    message: "Body incompleto"
                });
            }

            const senhaHash = await bcrypt.hash(password, 10);

            await clientesRepository.create({
                name,
                email,
                password: senhaHash,
                dateOffBirth,
                sex,
                weight,
                height,
                nationality
            });

            return response.status(201).json({
                message: "Cliente criado com sucesso!"
            });

        } catch (error) {
            console.error(error);
            return response.status(500).json({
                error: "Erro interno no servidor"
            });
        }
    });


app.post('/cliente/logar', async (req, res) => {


    try {

        const { email, senha } = req.body

        if (!email || !senha) {
            return res.status(400).json({
                message: "body incompleto"
            })
        }


        const clienteAutenticado = await clientesRepository.buscar(email);

        if (!clienteAutenticado) {
            return res.status(404).json({
                message: "cliente não encontrado"
            })
        }

        const senhaValida = await bcrypt.compare(senha, clienteAutenticado.clientes_senha)

        if (!senhaValida) {
            return res.status(401).json({
                error: "senha incorreta"
            })
        }

        const token = gerarToken();
        const tokenHash = gerarHashToken(token);

        const tokenSalvo = await tokensRepository.criarSalvarToken(
            clienteAutenticado.clientes_id,
            tokenHash,
            'cliente'
        )

        if (!tokenSalvo) {
            return res.status(400).json({
                message: "Falha ao salvar o token da sessão"
            })
        }

        return res.status(200).json({
            message: "cliente autenticado com sucesso",
            tokenAutorizacao: token
        })

    } catch (error) {
        console.error(error)
        return res.status(500).json({
            error: "Erro interno no servidor"
        })
    }


});

app.get('/gestao', async (request, response) => {

    try {

        const search = request.query.search;
        const clientes = await clientesRepository.list(search);

        return response.status(200).json(clientes);

    } catch (error) {
        console.error(error);
        return response.status(500).json({
            error: "Erro interno no servidor"
        });
    }
});


app.put('/gestao/:id', async (request, response) => {

    try {

        const clientId = request.params.id;
        const { name, dateOffBirth, sex, weight, height, nationality } = request.body;

        if (!clientId) {
            return response.status(400).json({
                message: "ID do cliente não informado"
            });
        }

        await clientesRepository.update(clientId, {
            name,
            dateOffBirth,
            sex,
            weight,
            height,
            nationality
        });

        return response.status(204).send();

    } catch (error) {
        console.error(error);
        return response.status(500).json({
            error: "Erro interno no servidor"
        });
    }
});


app.delete('/gestao/:id', async (request, response) => {

    try {

        const clientId = request.params.id;

        if (!clientId) {
            return response.status(400).json({
                message: "ID do cliente não informado"
            });
        }

        await clientesRepository.delete(clientId);

        return response.status(204).send();

    } catch (error) {
        console.error(error);
        return response.status(500).json({
            error: "Erro interno no servidor"
        });
    }
});


//admins controller

app.post('/admin', async (req, res) => {

    try {

        const { nome, email, senha } = req.body

        if (!nome || !email || !senha) {
            return res.status(400).json({
                message: "Body incompleto"
            })
        }

        const senhaHash = await bcrypt.hash(senha, 10)

        const result = await adminRepository.create(
            nome,
            email,
            senhaHash
        )

        if (!result) {
            return res.status(400).json({
                message: "Houve uma falha ao cadastrar o admin"
            })
        }

        return res.status(200).json({
            message: "admin criado com sucesso"
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({
            error: "Erro interno no servidor"
        })
    }

});

app.get('/admin', async (req, res) => {

    try {

        const usuarios = await adminRepository.listar();

        if (!usuarios) {
            return res.status(200).json({
                messages: "Não foi possivel obter os usuarios admin"
            })
        }

        return res.status(200).json(usuarios)

    } catch (error) {
        console.error(error)
        return res.status(500).json({
            error: "Erro interno no servidor"
        })
    }

});


app.post('/admin/logar', async (req, res) => {

    try {

        const { email, senha } = req.body

        if (!email || !senha) {
            return res.status(400).json({
                message: "body incompleto"
            })
        }


        const usuarioAutenticado = await adminRepository.buscar(email);

        if (!usuarioAutenticado) {
            return res.status(404).json({
                message: "Usuario não encontrado"
            })
        }

        const senhaValida = await bcrypt.compare(senha, usuarioAutenticado.admin_senha)

        if (!senhaValida) {
            return res.status(401).json({
                error: "senha incorreta"
            })
        }

        const token = gerarToken();
        const tokenHash = gerarHashToken(token);

        const tokenSalvo = await tokensRepository.criarSalvarToken(
            usuarioAutenticado.admin_id,
            tokenHash,
            'admin'
        )

        if (!tokenSalvo) {
            return res.status(400).json({
                message: "Falha ao salvar o token da sessão"
            })
        }

        return res.status(200).json({
            message: "usuario autenticado com sucesso",
            tokenAutorizacao: token
        })

    } catch (error) {
        console.error(error)
        return res.status(500).json({
            error: "Erro interno no servidor"
        })
    }

});

app.listen(PORT, () => { console.log("server rodando na porta " + PORT) })
