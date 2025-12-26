# PlayTruco Landing Page 🎴

Landing page premium para PlayTruco com 3D interativo usando Three.js.

## Stack

- **Vite** - Build tool rápido
- **Three.js** - Renderização 3D
- **GSAP** - Animações scroll
- **CSS Modular** - Arquitetura de estilos

## Features

- ✨ Modelo 3D interativo de cartas
- 🌙 Dark mode com toggle
- 📱 Totalmente responsivo
- ♿ Acessibilidade (ARIA, reduced motion)
- 🚀 Performance otimizada (60fps)
- 🎨 Paleta de cores premium

## Desenvolvimento

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview do build
npm run preview
```

## Estrutura

```
src/
├── main.js          # Entry point
├── loader.js        # Loading screen
├── scene/           # Three.js 3D scene
├── animations/      # GSAP animations
├── components/      # Header, Theme toggle
├── utils/           # Responsive utilities
└── styles/          # CSS modular
    ├── variables.css
    ├── base.css
    ├── components.css
    ├── sections.css
    ├── animations.css
    └── responsive.css
```

## Licença

MIT
