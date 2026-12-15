// FISHNORD – päivitetty sovellus ja kalastuskartta

// Välilehdet
const tabs = [...document.querySelectorAll('.tab')];

function showTab(id) {
  document.querySelectorAll('.panel').forEach(p =>
    p.classList.toggle('active', p.id === id)
  );

  tabs.forEach(t =>
    t.classList.toggle('active', t.dataset.tab === id)
  );

  if (id === 'map' && window.fishMap) {
    setTimeout(() => window.fishMap.invalidateSize(), 200);
  }
}

tabs.forEach(t =>
  t.addEventListener('click', () => showTab(t.dataset.tab))
);

document.querySelectorAll('[data-open]').forEach(b =>
  b.addEventListener('click', () => showTab(b.dataset.open))
);

// Kalalajit
const fish = [
  ['Hauki', 'Makean veden petokala.'],
  ['Ahven', 'Yleinen parvikala järvissä ja rannikkovesissä.'],
  ['Kuha', 'Suosii usein sameampia ja lämpimähköjä vesiä.'],
  ['Taimen', 'Kylmien ja hapekkaiden vesien lohikala.'],
  ['Lohi', 'Vaelluskala. Tarkista kalastussäännöt.'],
  ['Kirjolohi', 'Usein istutettu kalalaji.'],
  ['Harjus', 'Kylmien ja virtaavien vesien kala.'],
  ['Nieriä', 'Kylmien pohjoisten vesien lohikala.'],
  ['Turska', 'Pohjois-Atlantin merikala.'],
  ['Seiti', 'Pohjois-Atlantin turskakala.'],
  ['Kampela', 'Pohjan läheisyydessä elävä litteä merikala.'],
  ['Makrilli', 'Parvissa liikkuva merikala.']
];

function renderFish(q = '') {
  const root = document.getElementById('fishList');
  if (!root) return;

  root.innerHTML = '';

  fish
    .filter(x => x[0].toLowerCase().includes(q.toLowerCase()))
    .forEach(x => {
      const d = document.createElement('div');
      d.className = 'item';

      const strong = document.createElement('strong');
      strong.textContent = x[0];

      const span = document.createElement('span');
      span.textContent = x[1];

      d.append(strong, span);
      root.appendChild(d);
    });
}

renderFish();

document.getElementById('fishSearch')
  ?.addEventListener('input', e => renderFish(e.target.value));

// Uistinvinkit
const advice = {
  hauki: 'Kokeile lusikkauistinta, spinnerbaitia tai kumiviehettä.',
  ahven: 'Pienet lipat, vaaput ja jigipäät ovat tavallisia vaihtoehtoja.',
  kuha: 'Jigi ja pohjan tuntumassa uitettava viehe ovat yleisiä vaihtoehtoja.',
  taimen: 'Vaaput, lusikat ja pienet lipat voivat toimia.',
  lohi: 'Tarkista paikalliset lupa- ja rauhoitussäännöt.',
  turska: 'Merikalastuksessa käytetään usein pilkkejä ja jigejä.'
};

function updateAdvice() {
  const species = document.getElementById('species');
  const output = document.getElementById('lureAdvice');

  if (species && output) {
    output.textContent = advice[species.value] || '';
  }
}

document.getElementById('species')
  ?.addEventListener('change', updateAdvice);

updateAdvice();

// Haku
const searchable = [
  ...fish.map(x => ({
    name: x[0],
    desc: x[1],
    tab: 'fish'
  })),
  { name: 'Suomi', desc: 'Suomen vesialueet', tab: 'map' },
  { name: 'Ruotsi', desc: 'Ruotsin vesialueet', tab: 'map' },
  { name: 'Norja', desc: 'Norjan vesialueet', tab: 'map' }
];

function doSearch() {
  const input = document.getElementById('search');
  const root = document.getElementById('searchResults');

  if (!input || !root) return;

  const q = input.value.toLowerCase();
  root.innerHTML = '';

  if (!q) return;

  const found = searchable.filter(x =>
    x.name.toLowerCase().includes(q) ||
    x.desc.toLowerCase().includes(q)
  );

  if (!found.length) {
    root.textContent = 'Ei tuloksia.';
    return;
  }

  found.forEach(x => {
    const b = document.createElement('button');
    b.className = 'item';
    b.textContent = x.name + ' — ' + x.desc;
    b.addEventListener('click', () => showTab(x.tab));
    root.appendChild(b);
  });
}

document.getElementById('searchBtn')
  ?.addEventListener('click', doSearch);

document.getElementById('search')
  ?.addEventListener('keydown', e => {
    if (e.key === 'Enter') doSearch();
  });

// Kartta
window.fishMap = null;

function initFishMap() {
  const mapElement = document.getElementById('mapView');

  if (!mapElement || !window.L || window.fishMap) return;

  const map = L.map('mapView', {
    zoomControl: false,
    scrollWheelZoom: true,
    zoomSnap: 0.5,
    zoomDelta: 0.5,
    wheelPxPerZoomLevel: 100,
    tap: true
  }).setView([62.5, 18.5], 4);

  window.fishMap = map;

  // Peruskartta
  const streets = L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }
  );

  // Maaston korkeuskartta
  const terrain = L.tileLayer(
    'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    {
      maxZoom: 17,
      attribution: '© OpenTopoMap'
    }
  );

  // Merikarttatietojen päällekkäiskerros
  const sea = L.tileLayer(
    'https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png',
    {
      maxZoom: 18,
      attribution: '© OpenSeaMap'
    }
  );

  // Euroopan merialueiden syvyysaineisto
  const depth = L.tileLayer.wms(
    'https://ows.emodnet-bathymetry.eu/wms',
    {
      layers: 'emodnet:mean_multicolour',
      format: 'image/png',
      transparent: true,
      version: '1.1.1',
      attribution: '© EMODnet Bathymetry'
    }
  );

  streets.addTo(map);

  // Karttatasojen valinta
  L.control.layers(
    {
      'Peruskartta': streets,
      'Maastokartta': terrain
    },
    {
      'Merimerkinnät': sea,
      'Merialueiden syvyyskartta': depth
    },
    { collapsed: false }
  ).addTo(map);

  // Omat zoomauspainikkeet
  L.control.zoom({
    position: 'bottomright'
  }).addTo(map);

  // Maiden pikanäppäimet
  const countryControl = L.control({ position: 'topleft' });

  countryControl.onAdd = function () {
    const div = L.DomUtil.create('div', 'fishnord-countries');

    div.innerHTML = `
      <button data-country="fi">🇫🇮 Suomi</button>
      <button data-country="se">🇸🇪 Ruotsi</button>
      <button data-country="no">🇳🇴 Norja</button>
    `;

    L.DomEvent.disableClickPropagation(div);

    div.querySelectorAll('button').forEach(button => {
      button.addEventListener('click', () => {
        const places = {
          fi: [64.5, 26, 5],
          se: [62, 16, 5],
          no: [64, 10, 5]
        };

        const p = places[button.dataset.country];
        map.setView([p[0], p[1]], p[2]);
      });
    });

    return div;
  };

  countryControl.addTo(map);

  // Oma sijainti
  const locationControl = L.control({ position: 'bottomleft' });

  locationControl.onAdd = function () {
    const button = L.DomUtil.create('button', 'fishnord-location');
    button.type = 'button';
    button.textContent = '◎ Oma sijainti';
    button.title = 'Näytä oma sijainti';

    L.DomEvent.disableClickPropagation(button);

    button.addEventListener('click', () => {
      if (!navigator.geolocation) {
        alert('Sijainnin näyttäminen ei ole tuettu.');
        return;
      }

      button.textContent = 'Haetaan sijaintia…';

      navigator.geolocation.getCurrentPosition(
        position => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          map.setView([lat, lng], 13);

          if (window.userLocationMarker) {
            map.removeLayer(window.userLocationMarker);
          }

          window.userLocationMarker = L.marker([lat, lng])
            .addTo(map)
            .bindPopup('Oma sijaintisi')
            .openPopup();

          button.textContent = '◎ Oma sijainti';
        },
        () => {
          alert('Sijaintia ei saatu. Tarkista selaimen sijaintilupa.');
          button.textContent = '◎ Oma sijainti';
        },
        {
          enableHighAccuracy: true,
          timeout: 10000
        }
      );
    });

    return button;
  };

  locationControl.addTo(map);

  setTimeout(() => map.invalidateSize(), 300);
}

initFishMap();

// Korjaa kartan kokoa, kun välilehti avataan
window.addEventListener('resize', () => {
  if (window.fishMap) {
    window.fishMap.invalidateSize();
  }
});

// Service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
