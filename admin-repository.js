import sql from "./conect.js";

export class databaseAdmin{
    
   async create(nome, email, senha){

        const result = await sql.sql`
        INSERT INTO admins (
            admin_nome,
            admin_email,
            admin_senha
        )
        VALUES (
            ${nome},
            ${email},
            ${senha}
        );
    `;
    return result
   }

  async listar() {
    const result = await sql.sql`
        SELECT * FROM admins;
    `;

    return result.rows;
}

 async buscar(email) {
    const result = await sql.sql`
        SELECT * FROM admins
        WHERE admin_email = ${email};
    `;

    return result.rows[0] || null;
}

}