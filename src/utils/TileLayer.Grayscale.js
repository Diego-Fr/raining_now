/*
 * L.TileLayer.Grayscale is a regular tilelayer with grayscale makeover.
 */

//registra (ou re-registra) L.tileLayer.grayscale no L global. Virou uma função exportada, em vez de só
//rodar uma vez na importação, porque o L global vem de um <script> externo (CDN do Leaflet) carregado à
//parte do bundle - dependendo da ordem/velocidade de carregamento, a extensão pode acabar não existindo
//ainda (ou até ser sobrescrita depois) quando alguém tenta usar L.tileLayer.grayscale. Quem for USAR essa
//camada deve chamar essa função de novo logo antes de criar a camada, pra se "auto-curar" nesse caso.
export function registerGrayscaleTileLayer(){
	if(typeof L === 'undefined' || !L.TileLayer) return false;
	if(typeof L.tileLayer.grayscale === 'function') return true;

	L.TileLayer.Grayscale = L.TileLayer.extend({
		options: {
			quotaRed: 21,
			quotaGreen: 255,
			quotaBlue: 8,
			quotaDividerTune: 0,
			quotaDivider: function() {
				return this.quotaRed + this.quotaGreen + this.quotaBlue + this.quotaDividerTune;
			}
		},

		initialize: function (url, options) {
			options = options || {}
			options.crossOrigin = true;
			L.TileLayer.prototype.initialize.call(this, url, options);

			this.on('tileload', function(e) {
				this._makeGrayscale(e.tile);
			});
		},

		_createTile: function () {
			var tile = L.TileLayer.prototype._createTile.call(this);
			tile.crossOrigin = "Anonymous";
			return tile;
		},

		_makeGrayscale: function (img) {
			if (img.getAttribute('data-grayscaled'))
				return;

			//se o navegador já tiver essa mesma url de tile em cache sem CORS (ex: depois de usar a opção
			//"OpenStreetMap" normal, que não pede crossOrigin), o canvas fica "contaminado" e getImageData
			//lança uma exceção. Sem o try/catch, isso quebrava no meio do callback de 'tileload' do Leaflet
			//e a camada ficava travada sem nunca aparecer (o tile nem chega a ficar visível, nem cinza nem colorido)
			try {
				img.crossOrigin = '';
				var canvas = document.createElement("canvas");
				canvas.width = img.width;
				canvas.height = img.height;
				var ctx = canvas.getContext("2d");
				ctx.drawImage(img, 0, 0);

				var imgd = ctx.getImageData(0, 0, canvas.width, canvas.height);
				var pix = imgd.data;
				for (var i = 0, n = pix.length; i < n; i += 4) {
	                        pix[i] = pix[i + 1] = pix[i + 2] = (this.options.quotaRed * pix[i] + this.options.quotaGreen * pix[i + 1] + this.options.quotaBlue * pix[i + 2]) / this.options.quotaDivider();
				}
				ctx.putImageData(imgd, 0, 0);
				img.setAttribute('data-grayscaled', true);
				img.src = canvas.toDataURL();
			} catch (e) {
				//não deu pra converter esse tile (canvas contaminado por CORS) - deixa ele como veio
				//(colorido) em vez de travar o carregamento da camada inteira
				img.setAttribute('data-grayscaled', true);
				console.warn('Não foi possível converter tile para escala de cinza:', e);
			}
		}
	});

	L.tileLayer.grayscale = function (url, options) {
		return new L.TileLayer.Grayscale(url, options);
	};

	return true;
}

//tenta registrar assim que esse módulo carregar (funciona na maioria das vezes - isso só não é suficiente
//sozinho por causa da corrida com o <script> externo do Leaflet, daí o registerGrayscaleTileLayer()
//também ser chamado de novo em baseLayers.js, bem antes de cada uso)
registerGrayscaleTileLayer();
