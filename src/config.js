// ─────────────────────────────────────────────────────────────
//  Edita aquí todos los datos de la boda. No hace falta tocar
//  ningún otro archivo para personalizar la invitación.
// ─────────────────────────────────────────────────────────────

export const boda = {
  novia: 'Ilaria',
  novio: 'Teodoro',

  // Fecha y hora de la ceremonia (hora local del lugar de la boda).
  // Formato: AAAA-MM-DDTHH:MM:SS
  fecha: '2027-07-24T17:00:00',
  fechaTexto: 'Sábado 24 de julio de 2027',

  lugar: 'Villa Limonaia',
  ciudad: 'Positano, Costa Amalfitana',
  direccion: 'Via dei Limoni 12, Positano',
  // Link de Google Maps del lugar (botón "Cómo llegar")
  mapa: 'https://maps.google.com/?q=Positano',

  invitacion: 'Con la bendición de nuestras familias, te invitamos a celebrar nuestra boda',

  historia: [
    'Nuestra historia empezó en un tren que se atrasó tres horas. Un asiento libre, una conversación sin prisa y un café de máquina bastaron para cambiarlo todo.',
    'Lo que parecía un encuentro casual se volvió cartas, viajes cortos y largas llamadas de madrugada. Aprendimos a cuidarnos en los días buenos y en los difíciles.',
    'Hoy elegimos seguir caminando juntos, y queremos hacerlo frente a las personas que más queremos.',
  ],

  celebracion: {
    titulo: 'La celebración',
    texto: 'La ceremonia y la fiesta serán en los jardines de la villa, frente al mar. Te esperamos para brindar con nosotros al atardecer.',
    hora: '5:00 p. m.',
    vestimenta: 'Formal de verano · tonos claros',
  },

  // Programa del día. icono: brindis | anillos | coctel | cena | pastel | baile | musica | despedida
  programa: [
    { hora: '4:30 p. m.', titulo: 'Llegada y bebidas de bienvenida', icono: 'brindis' },
    { hora: '5:00 p. m.', titulo: 'Ceremonia', icono: 'anillos' },
    { hora: '6:00 p. m.', titulo: 'Hora del cóctel', icono: 'coctel' },
    { hora: '7:30 p. m.', titulo: 'Cena', icono: 'cena' },
    { hora: '9:00 p. m.', titulo: 'Pastel y brindis', icono: 'pastel' },
    { hora: '9:30 p. m.', titulo: 'Primer baile', icono: 'baile' },
    { hora: '10:00 p. m.', titulo: 'A bailar bajo las estrellas', icono: 'musica' },
    { hora: '1:00 a. m.', titulo: 'Despedida', icono: 'despedida' },
  ],

  // Música de fondo: si pones un archivo en public/musica.mp3 se usa ese.
  // Si no existe, suena una melodía suave generada en el navegador.
  musica: import.meta.env.BASE_URL + 'musica.mp3',
}
