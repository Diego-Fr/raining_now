//definição das camadas base disponíveis no seletor estilo Google Maps.
//"swatch" é só um gradiente css usado como miniatura (sem precisar baixar/embutir imagem real de tile).
const baseLayers = [
    {
        id: 'grayscale',
        label: 'Padrão',
        swatch: 'linear-gradient(135deg, #d8d8d8, #8a8a8a)',
        create: () => L.tileLayer.grayscale('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        })
    },
    {
        id: 'satellite',
        label: 'Satélite',
        swatch: 'linear-gradient(135deg, #3a4a2d, #6b5a3a)',
        create: () => L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
        })
    },
    {
        id: 'osm',
        label: 'OpenStreetMap',
        swatch: 'linear-gradient(135deg, #eef0d5 0%, #b9d7a8 55%, #a9cdfb 100%)',
        create: () => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        })
    }
]

export default baseLayers
