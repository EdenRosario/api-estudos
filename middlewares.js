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

            const authorization = req.headers.authorization;

            console.log("Token no middleware", authorization)
            if (!authorization) {
                return res.status(401).json({
                    message: "Você não está autenticado."
                })
            }

          

            const tokenHash = gerarHashToken(authorization);

            console.log("Hash gerado:", tokenHash);

            const tokenValido = await tokensRepository.verificarToken(tokenHash);

            console.log("Resultado da validação:", tokenValido);
            
            if (!tokenValido) {
                return res.status(401).json({
                    message: "Token invalido ou expirado"
                })
            }

            req.usuario = tokenValido;

            console.log("Usuário autenticado:", req.usuario);

            next();

        } catch (error) {
            console.error("Erro ao validadr o token", error)
            return res.status(500).json({
                message: "Erro interno ao validar o token"
            });


        }

    }

}