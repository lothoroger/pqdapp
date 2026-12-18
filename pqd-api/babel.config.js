 module.exports = {
  "presets": [[
      "@babel/preset-env",
      { "targets": { "node": "current" } }
    ],
    "@babel/preset-react"
  ],
  "plugins": [
    "@babel/plugin-transform-destructuring",
    "@babel/plugin-proposal-optional-chaining",
    "@babel/plugin-proposal-class-properties"
  ]
}