import sql from "./conect.js"

export class databaseTokens{

async criarSalvarToken(id, tokenHash, tipo) {

    const result = await sql.sql`
        INSERT INTO tokens (
            token_hash,
            tipo,
            admin_id,
            cliente_id,
            expira_em
        )
        VALUES (
            ${tokenHash},
            ${tipo},
            ${tipo === 'admin' ? id : null},
            ${tipo === 'cliente' ? id : null},
            NOW() + INTERVAL '15 minutes'
        )
        RETURNING token_id;
    `;

    return result.rows.length > 0;
}

async verificarToken(tokenHash) {

    const result = await sql.sql`
        SELECT token_id, tipo, admin_id, cliente_id
        FROM tokens
        WHERE token_hash = ${tokenHash}
        AND expira_em > NOW()
        AND revogado_em IS NULL;
    `;

    return result.rows[0] || null;
}  

async obterToken(tokenId, id, tipo) {

    const result = await sql.sql`
        SELECT *
        FROM tokens
        WHERE token_id = ${tokenId}
          AND tipo = ${tipo}
          AND (
              (tipo = 'cliente' AND cliente_id = ${id})
              OR
              (tipo = 'admin' AND admin_id = ${id})
          )
          AND revogado_em IS NULL
          AND expira_em > CURRENT_TIMESTAMP
        LIMIT 1
    `;

    return result[0] || null;
}

async obterTodosTokens() {

    const result = await sql.sql`
        SELECT *
        FROM tokens
        ORDER BY token_id ASC
    `;

    return result;
}

}