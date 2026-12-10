# Media pack: what to replace

Every file listed below is a placeholder the site already points to. To use your own work, **overwrite the file with yours using the same name**, then refresh the page. No code changes are needed.

If you received this as a separate media pack, copy its folders (`images`, `videos`, `certificates`, `logos`, `audio`) into the project's `public/` folder and overwrite when asked.

## Rules of thumb

- Keep each file's aspect ratio. If your piece has a different ratio, change `aspect` for that entry in `src/data/projects.js` (`'16/9'`, `'9/16'`, `'1/1'` or `'4/5'`).
- A different file name or type (a `.png`, a `.webm`, a Cloudinary link)? Edit that entry's `src`, `poster` or `image` in `src/data/*.js`.
- Videos: MP4 (H.264 video, AAC audio). Cloudflare Pages accepts single files up to 25 MiB, so keep videos under that or host them on Cloudinary (or another media host) and paste the URL into `src`. Videos never autoplay; sound only starts when a visitor presses play.
- Posters (`images/posters/`) are the frame shown before a video plays: same ratio as the video, JPG.
- Images: JPG or WebP, roughly 300 to 800 KB each. Certificates: JPG or PNG, A4 landscape (1.414:1), 1600 px wide.
- Logos: SVG is best. A PNG works too (512 px, transparent background) with the same name and a `.png` ending. A tool with no logo file shows a dashed empty slot instead of a fake mark.
- Sound: optional. Put a file you own or have licensed at `audio/transition.mp3` and set `transitionAudio: '/audio/transition.mp3'` in `src/data/site.js`. Otherwise the site plays its own built-in sound.
- `npm run media` prints the table below with live status.

## Files

| File (inside public/) | Used for | Ratio | Recommended | Status |
| --- | --- | --- | --- | --- |
| videos/ai-videos-01.webm | AI VIDEOS #01 (video) | 16:9 | 1920 x 1080, WebM | in place |
| videos/ai-videos-01.mp4 | AI VIDEOS #01 (video) | 16:9 | 1920 x 1080, MP4 H.264 | in place |
| images/posters/ai-videos-01.jpg | AI VIDEOS #01 poster (frame shown before play) | 16:9 | 1920 x 1080, JPG | in place |
| videos/ai-videos-02.mp4 | AI VIDEOS #02 (video) | 16:9 | 1920 x 1080, MP4 H.264 | in place |
| images/posters/ai-videos-02.jpg | AI VIDEOS #02 poster (frame shown before play) | 16:9 | 1920 x 1080, JPG | in place |
| videos/ai-videos-03.mp4 | AI VIDEOS #03 (video) | 16:9 | 1920 x 1080, MP4 H.264 | in place |
| images/posters/ai-videos-03.jpg | AI VIDEOS #03 poster (frame shown before play) | 16:9 | 1920 x 1080, JPG | in place |
| videos/ai-videos-04.mp4 | AI VIDEOS #04 (video) | 9:16 | 1080 x 1920, MP4 H.264 | in place |
| images/posters/ai-videos-04.jpg | AI VIDEOS #04 poster (frame shown before play) | 9:16 | 1080 x 1920, JPG | in place |
| images/ai-images-01.jpg | AI IMAGES #01 (image) | 1:1 | 1600 x 1600, JPG or WebP | in place |
| images/ai-images-02.jpg | AI IMAGES #02 (image) | 4:5 | 1280 x 1600, JPG or WebP | in place |
| images/ai-images-03.jpg | AI IMAGES #03 (image) | 16:9 | 1920 x 1080, JPG or WebP | in place |
| images/ai-images-04.jpg | AI IMAGES #04 (image) | 1:1 | 1600 x 1600, JPG or WebP | in place |
| videos/marketing-reels-01.mp4 | MARKETING REELS #01 (video) | 9:16 | 1080 x 1920, MP4 H.264 | in place |
| images/posters/marketing-reels-01.jpg | MARKETING REELS #01 poster (frame shown before play) | 9:16 | 1080 x 1920, JPG | in place |
| videos/marketing-reels-02.mp4 | MARKETING REELS #02 (video) | 9:16 | 1080 x 1920, MP4 H.264 | in place |
| images/posters/marketing-reels-02.jpg | MARKETING REELS #02 poster (frame shown before play) | 9:16 | 1080 x 1920, JPG | in place |
| videos/marketing-reels-03.mp4 | MARKETING REELS #03 (video) | 9:16 | 1080 x 1920, MP4 H.264 | in place |
| images/posters/marketing-reels-03.jpg | MARKETING REELS #03 poster (frame shown before play) | 9:16 | 1080 x 1920, JPG | in place |
| videos/marketing-reels-04.mp4 | MARKETING REELS #04 (video) | 9:16 | 1080 x 1920, MP4 H.264 | in place |
| images/posters/marketing-reels-04.jpg | MARKETING REELS #04 poster (frame shown before play) | 9:16 | 1080 x 1920, JPG | in place |
| videos/informative-videos-01.mp4 | INFORMATIVE VIDEOS #01 (video) | 16:9 | 1920 x 1080, MP4 H.264 | in place |
| images/posters/informative-videos-01.jpg | INFORMATIVE VIDEOS #01 poster (frame shown before play) | 16:9 | 1920 x 1080, JPG | in place |
| videos/informative-videos-02.mp4 | INFORMATIVE VIDEOS #02 (video) | 16:9 | 1920 x 1080, MP4 H.264 | in place |
| images/posters/informative-videos-02.jpg | INFORMATIVE VIDEOS #02 poster (frame shown before play) | 16:9 | 1920 x 1080, JPG | in place |
| videos/informative-videos-03.mp4 | INFORMATIVE VIDEOS #03 (video) | 16:9 | 1920 x 1080, MP4 H.264 | in place |
| images/posters/informative-videos-03.jpg | INFORMATIVE VIDEOS #03 poster (frame shown before play) | 16:9 | 1920 x 1080, JPG | in place |
| videos/informative-videos-04.mp4 | INFORMATIVE VIDEOS #04 (video) | 16:9 | 1920 x 1080, MP4 H.264 | in place |
| images/posters/informative-videos-04.jpg | INFORMATIVE VIDEOS #04 poster (frame shown before play) | 16:9 | 1920 x 1080, JPG | in place |
| videos/funky-videos-01.mp4 | FUNKY VIDEOS #01 (video) | 9:16 | 1080 x 1920, MP4 H.264 | in place |
| images/posters/funky-videos-01.jpg | FUNKY VIDEOS #01 poster (frame shown before play) | 9:16 | 1080 x 1920, JPG | in place |
| videos/funky-videos-02.mp4 | FUNKY VIDEOS #02 (video) | 1:1 | 1080 x 1080, MP4 H.264 | in place |
| images/posters/funky-videos-02.jpg | FUNKY VIDEOS #02 poster (frame shown before play) | 1:1 | 1080 x 1080, JPG | in place |
| videos/funky-videos-03.mp4 | FUNKY VIDEOS #03 (video) | 9:16 | 1080 x 1920, MP4 H.264 | in place |
| images/posters/funky-videos-03.jpg | FUNKY VIDEOS #03 poster (frame shown before play) | 9:16 | 1080 x 1920, JPG | in place |
| videos/funky-videos-04.mp4 | FUNKY VIDEOS #04 (video) | 16:9 | 1920 x 1080, MP4 H.264 | in place |
| images/posters/funky-videos-04.jpg | FUNKY VIDEOS #04 poster (frame shown before play) | 16:9 | 1920 x 1080, JPG | in place |
| certificates/cert-01.jpg | Certificate 01 | 1.414:1 (A4 landscape) | 1600 x 1131, JPG or PNG | in place |
| certificates/cert-02.jpg | Certificate 02 | 1.414:1 (A4 landscape) | 1600 x 1131, JPG or PNG | in place |
| certificates/cert-03.jpg | Certificate 03 | 1.414:1 (A4 landscape) | 1600 x 1131, JPG or PNG | in place |
| certificates/cert-04.jpg | Certificate 04 | 1.414:1 (A4 landscape) | 1600 x 1131, JPG or PNG | in place |
| certificates/cert-05.jpg | Certificate 05 | 1.414:1 (A4 landscape) | 1600 x 1131, JPG or PNG | in place |
| certificates/cert-06.jpg | Certificate 06 | 1.414:1 (A4 landscape) | 1600 x 1131, JPG or PNG | in place |
| certificates/cert-07.jpg | Certificate 07 | 1.414:1 (A4 landscape) | 1600 x 1131, JPG or PNG | in place |
| certificates/cert-08.jpg | Certificate 08 | 1.414:1 (A4 landscape) | 1600 x 1131, JPG or PNG | in place |
| certificates/cert-09.jpg | Certificate 09 | 1.414:1 (A4 landscape) | 1600 x 1131, JPG or PNG | in place |
| certificates/cert-10.jpg | Certificate 10 | 1.414:1 (A4 landscape) | 1600 x 1131, JPG or PNG | in place |
| logos/capcut.svg | CapCut logo | square-ish | SVG, or PNG 512 px with transparency (name it capcut.png) | ADD YOURS |
| logos/davinci-resolve.svg | DaVinci Resolve logo | square-ish | SVG, or PNG 512 px with transparency (name it davinci-resolve.png) | ADD YOURS |
| logos/kinemaster.svg | KineMaster logo | square-ish | SVG, or PNG 512 px with transparency (name it kinemaster.png) | ADD YOURS |
| logos/photopea.svg | Photopea logo | square-ish | SVG, or PNG 512 px with transparency (name it photopea.png) | in place |
| logos/canva.svg | Canva logo | square-ish | SVG, or PNG 512 px with transparency (name it canva.png) | ADD YOURS |
| logos/adobe-express.svg | Adobe Express logo | square-ish | SVG, or PNG 512 px with transparency (name it adobe-express.png) | ADD YOURS |
| logos/flow.svg | Flow logo | square-ish | SVG, or PNG 512 px with transparency (name it flow.png) | ADD YOURS |
| logos/kling.svg | Kling logo | square-ish | SVG, or PNG 512 px with transparency (name it kling.png) | in place |
| logos/seedance.svg | Seedance logo | square-ish | SVG, or PNG 512 px with transparency (name it seedance.png) | ADD YOURS |
| logos/leonardo-ai.svg | Leonardo AI logo | square-ish | SVG, or PNG 512 px with transparency (name it leonardo-ai.png) | ADD YOURS |
| logos/chatgpt.svg | ChatGPT logo | square-ish | SVG, or PNG 512 px with transparency (name it chatgpt.png) | in place |
| logos/gemini.svg | Gemini logo | square-ish | SVG, or PNG 512 px with transparency (name it gemini.png) | in place |
| logos/python.svg | Python logo | square-ish | SVG, or PNG 512 px with transparency (name it python.png) | in place |
| logos/html5.svg | HTML logo | square-ish | SVG, or PNG 512 px with transparency (name it html5.png) | in place |
| logos/css3.svg | CSS logo | square-ish | SVG, or PNG 512 px with transparency (name it css3.png) | in place |
| logos/bootstrap.svg | Bootstrap logo | square-ish | SVG, or PNG 512 px with transparency (name it bootstrap.png) | in place |
| logos/flask.svg | Flask logo | square-ish | SVG, or PNG 512 px with transparency (name it flask.png) | in place |
| logos/mysql.svg | MySQL logo | square-ish | SVG, or PNG 512 px with transparency (name it mysql.png) | in place |
