import mongoose from 'mongoose';


Object.assign(globalThis, {
  localStorage: {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  },
});

async function sincronizar() {

  process.loadEnvFile();


  const { initialProducts: produtosDoFront } = await import(
    '../Front-end/src/app/services/products.js'
  );


  const initialProducts = produtosDoFront.map(p => ({
    ...p,
    estoque: (p as { estoque?: number }).estoque ?? 10,
  }));

  const uri = process.env.DATABASE_URL;

  if (!uri) {
    throw new Error('DATABASE_URL não configurada');
  }

  // Confere todos os produtos antes de gravar no banco.
  for (const produto of initialProducts) {
    if (
      !produto.nome.trim() ||
      !produto.descricao.trim() ||
      !produto.imagem.trim() ||
      !produto.categoria.trim() ||
      !Number.isFinite(produto.preco) ||
      produto.preco < 0 ||
      !Number.isSafeInteger(produto.estoque) ||
      produto.estoque < 0
    ) {
      throw new Error(`Dados inválidos no produto ${produto.id}`);
    }
  }

  await mongoose.connect(uri);

  try {

    const banco = mongoose.connection.db!;

    if (banco.databaseName !== 'happy_pet') {
      throw new Error('Banco incorreto: confira DATABASE_URL no .env (esperado: happy_pet)');
    }

    const produtos = banco.collection<{
      _id: number;
    }>('produtos');

    const contadores = banco.collection<{
      _id: string;
      seq: number;
    }>('contadores');

    const ids = initialProducts.map(p => p.id);

    if (
      ids.some(id => !Number.isSafeInteger(id) || id <= 0) ||
      new Set(ids).size !== ids.length
    ) {
      throw new Error('Existem IDs inválidos ou duplicados');
    }

    const idsInvalidos = await produtos.countDocuments({
      $expr: {
        $eq: [{ $isNumber: '$_id' }, false]
      }
    });

    if (idsInvalidos > 0) {
      throw new Error(
        'Ainda existem produtos com ObjectId ou outros IDs não numéricos'
      );
    }

    for (const produto of initialProducts) {

      await produtos.updateOne(
        { _id: produto.id },
        {
          $set: {
            nome: produto.nome,
            descricao: produto.descricao,
            preco: produto.preco,
            imagem: produto.imagem.trim(),
            categoria: produto.categoria,
            updatedAt: new Date()
          },

          $setOnInsert: {
            estoque: produto.estoque,
            ativo: true,
            createdAt: new Date()
          }
        },
        { upsert: true }
      );

      console.log(`Sincronizado: ${produto.nome}`);
    }

    const maior = await produtos.findOne(
      {},
      { sort: { _id: -1 } }
    );

    await contadores.updateOne(
      { _id: 'produtos' },
      { $max: { seq: maior?._id ?? 0 } },
      { upsert: true }
    );

    console.log('Produtos sincronizados com sucesso!');

  } finally {
    await mongoose.disconnect();
  }
}

sincronizar().catch(erro => {
  console.error(erro);
  process.exitCode = 1;
});