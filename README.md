# 湯圓大暴走

An interactive 3D comic, printed like a 1970s Taiwanese manga: 阿圓師 teaches you to make 湯圓 for 冬至 in eight steps, and every step goes wrong. You pour, stretch, roll, throw slippers and argue about sweet or salty; the page you made is yours to keep at the end.

![The first page](docs/readme/cover.jpg)

```sh
npm run dev       # http://localhost:5320
npm run check     # types, recordings, font glyphs, nothing private
npm run build && npm run preview   # http://localhost:5321
npm run deploy    # build + Cloudflare Pages (project rice-ball-riot)
```

How it is built: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). The story and the rules of the look: [docs/DESIGN.md](docs/DESIGN.md).
