import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'

const frameworkImports = [
  'react',
  'react/*',
  'react-dom',
  'react-dom/*',
  'wxt',
  'wxt/*',
  '#imports',
]
const restrictedGlobals = [
  'chrome',
  'browser',
  'window',
  'document',
  'navigator',
  'SpeechRecognition',
  'webkitSpeechRecognition',
  'speechSynthesis',
  'SpeechSynthesisUtterance',
].map((name) => ({
  name,
  message: '領域層與應用層不得使用瀏覽器全域物件，請改由 port 取得',
}))
const domTypeSelector =
  'TSTypeReference > Identifier[name=/^(Document|Window|Element|Node|Event|HTML.*Element)$/]'
const restrictedSyntax = [
  {
    selector: domTypeSelector,
    message: '領域層與應用層不得引用 DOM 型別',
  },
]

// 中文、日文與韓文的文字；開發者才看得到的 Error 訊息不在此限
const CJK = '/[\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af]/'
const fixedTextMessage =
  '介面文字必須以代號從翻譯檔取得（packages/core/shared/translations），不得直接寫在 ui'
const fixedTextSyntax = [
  `:not(NewExpression) > Literal[value=${CJK}]`,
  `JSXText[value=${CJK}]`,
  `:not(NewExpression) > TemplateLiteral > TemplateElement[value.raw=${CJK}]`,
].map((selector) => ({ selector, message: fixedTextMessage }))

const layerImports = (patterns, message) => ({
  patterns: [{ group: patterns, message }],
})

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/.output/**',
      '**/.wxt/**',
      '**/build/**',
      '**/coverage/**',
      '**/*.min.js',
    ],
  },
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,

  // extension 的 domain：不得引用外層，也不得引用框架
  {
    files: ['apps/extension/src/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        layerImports(
          [
            '**/application',
            '**/application/**',
            '**/adapter',
            '**/adapter/**',
            '**/ui',
            '**/ui/**',
            '**/entrypoints',
            '**/entrypoints/**',
            ...frameworkImports,
          ],
          'extension 的 domain 只能依賴自己與 core',
        ),
      ],
      'no-restricted-globals': ['error', ...restrictedGlobals],
      'no-restricted-syntax': ['error', ...restrictedSyntax],
    },
  },

  // extension 的 application：不得引用 adapter、ui、entrypoints，也不得引用框架
  {
    files: ['apps/extension/src/application/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        layerImports(
          [
            '**/adapter',
            '**/adapter/**',
            '**/ui',
            '**/ui/**',
            '**/entrypoints',
            '**/entrypoints/**',
            ...frameworkImports,
          ],
          'extension 的 application 只能依賴 domain、port 與 core',
        ),
      ],
      'no-restricted-globals': ['error', ...restrictedGlobals],
      'no-restricted-syntax': ['error', ...restrictedSyntax],
    },
  },

  // core：不得引用框架、extension 與 website
  {
    files: ['packages/core/src/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        layerImports(
          [
            ...frameworkImports,
            'extension',
            'extension/*',
            'apps/extension',
            'apps/extension/*',
            '**/extension/**',
            'website',
            'website/*',
            'apps/website',
            'apps/website/*',
            '**/website/**',
          ],
          'core 不得依賴框架、extension 與 website',
        ),
      ],
      'no-restricted-globals': ['error', ...restrictedGlobals],
      'no-restricted-syntax': ['error', ...restrictedSyntax],
    },
  },

  // core 的 domain：另外不得引用 application
  {
    files: ['packages/core/src/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        layerImports(
          [
            '**/application',
            '**/application/**',
            ...frameworkImports,
            'extension',
            'extension/*',
            'apps/extension',
            'apps/extension/*',
            '**/extension/**',
            'website',
            'website/*',
            'apps/website',
            'apps/website/*',
            '**/website/**',
          ],
          'core 的 domain 不得依賴 application、框架、extension 與 website',
        ),
      ],
    },
  },

  // 網站與插件的畫面不得直接寫介面文字（20261225-153802/NFR-009）
  {
    files: ['apps/website/src/ui/**', 'apps/extension/src/ui/**'],
    rules: {
      'no-restricted-syntax': ['error', ...fixedTextSyntax],
    },
  },

  // website 不得有 domain、application
  {
    files: ['apps/website/src/domain/**', 'apps/website/src/application/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Program',
          message: 'website 只分 adapter 與 ui，不得有 domain 與 application',
        },
      ],
    },
  },
)
