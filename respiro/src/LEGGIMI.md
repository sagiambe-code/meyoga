# Il respiro — sorgente delle animazioni

`respiro.js` importa solo i moduli di Anime.js 4 che servono e si compila in `../respiro.min.js`:

    npm i animejs@4 esbuild
    npx esbuild respiro.js --bundle --minify --format=iife --target=es2019 --outfile=../respiro.min.js
