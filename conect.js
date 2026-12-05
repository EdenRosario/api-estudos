import { PGlite } from '@electric-sql/pglite';

const sql = await PGlite.create();

// Criando a tabela de clientes
await sql.exec(`
    CREATE TABLE IF NOT EXISTS clientes (
        clientes_id SERIAL PRIMARY KEY,
        clientes_nome VARCHAR(150) NOT NULL,
        clientes_nascimento DATE,
        clientes_sexo VARCHAR(30),
        clientes_peso NUMERIC(6,2),
        clientes_altura NUMERIC(5,2),
        clientes_nacionalidade VARCHAR(100)
    );
`);

console.log("Banco de dados em memória inicializado!");

export default sql;