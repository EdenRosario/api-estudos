
import sql from "./conect.js";

export class DatabasePGlite {

    async create(client) {

        const {
            name,
            dateOffBirth,
            sex,
            weight,
            height,
            nationality
        } = client;

        await sql.sql`
            INSERT INTO clientes (
                clientes_nome,
                clientes_nascimento,
                clientes_sexo,
                clientes_peso,
                clientes_altura,
                clientes_nacionalidade
            )
            VALUES (
                ${name},
                ${dateOffBirth},
                ${sex},
                ${weight},
                ${height},
                ${nationality}
            );
        `;
    }

    async list(search) {

        let resultado;

        if (search) {
            const busca = `%${search}%`;

            resultado = await sql.sql`
                SELECT *
                FROM clientes
                WHERE clientes_nome ILIKE ${busca};
            `;
        } else {
            resultado = await sql.sql`
                SELECT * FROM clientes;
            `;
        }

        return resultado.rows;
    }

    async update(id, client) {

        const {
            name,
            dateOffBirth,
            sex,
            weight,
            height,
            nationality
        } = client;

        await sql.sql`
            UPDATE clientes SET
                clientes_nome = ${name},
                clientes_nascimento = ${dateOffBirth},
                clientes_sexo = ${sex},
                clientes_peso = ${weight},
                clientes_altura = ${height},
                clientes_nacionalidade = ${nationality}
            WHERE clientes_id = ${id};
        `;
    }

    async delete(clientId) {

        await sql.sql`
            DELETE FROM clientes
            WHERE clientes_id = ${clientId};
        `;
    }
}
