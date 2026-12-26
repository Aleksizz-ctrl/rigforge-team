// ЗАГЛУШКА: участник 2 заменит этот файл, участник 3 добавит POST, PUT, DELETE
const { Router } = require('express');

const router = Router();

router.get('/', (req, res) => res.json([]));

module.exports = router;
