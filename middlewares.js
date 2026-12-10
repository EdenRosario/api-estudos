import { databaseTokens } from './tokens-repository.js';
const tokensRepository = new databaseTokens();
import crypto from 'node:crypto';


const gerarHashToken = (token) => {

    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
};

export class operacoesMiddleware {

    async autenticarToken(req, res, next) {

        try {

            const token = req.headers.authorization?.replace("Bearer", "").trim();

            if (!token) {
                return res.status(401).json({
                    message: "Você não está autenticado."
                })
            }

            const tokenHash = gerarHashToken(token);

            const tokenValido = await tokensRepository.verificarToken(tokenHash);

            if (!tokenValido) {
                return res.status(401).json({
                    message: "Token invalido ou expirado"
                })
            }
            req.usuario = tokenValido;

            next();
            
        } catch (error) {
            console.error("Erro ao validadr o token", error)
            return res.status(500).json({
                message: "Erro interno ao validar o token"
            });


        }

    }

}