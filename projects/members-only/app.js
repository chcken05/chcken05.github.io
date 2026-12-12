require('dotenv').config({ quiet: true });
const path = require('node:path');
const express = require('express');
const authRouter = require('./routes/authRouter');

const app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => res.render('index', { title: 'Members Only' }));
app.use('/', authRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Members Only running at http://localhost:${PORT}`));
