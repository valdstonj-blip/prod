# Documentação Técnica: Sistema PM3 Estudos

## 1. Visão Geral do Sistema
O **PM3 Estudos** é um dashboard analítico focado no monitoramento de estudos operacionais e implantação de OPMs. Ele processa dados diretamente de planilhas do Google Sheets para fornecer visualizações em tempo real, estatísticas de saúde de processos e relatórios detalhados.

### Arquitetura Tech:
- **Frontend**: React 18+ (Vite)
- **Estilização**: Tailwind CSS (Tema Azul Claro Brilhoso)
- **Gráficos**: Recharts
- **Animações**: Framer Motion
- **Processamento de Dados**: PapaParse (CSV) / Lógica Customizada
- **Exportação**: jsPDF / jsPDF-AutoTable

---

## 2. O que foi feito (Passo a Passo)
1. **Estrutura Base**: Configuração do ambiente Vite com TypeScript e suporte a Tailwind.
2. **Componente Dashboard (Estudos Operacionais)**:
   - Visualização de documentos (BRAT e outros).
   - Filtros por trimestre, mês e tipo de documento.
   - Sincronização automática com link padrão do Google Sheets.
3. **Componente AdminDashboard (Implantação de OPM)**:
   - Monitoramento de ações por Unidade (OPM).
   - Análise de "Saúde do Processo" (Crítico, Atrasado, Atenção, Normal).
   - Destaque automático de "Evento Concluído" (100% execução).
   - Gerador de relatórios PDF personalizados.
4. **Customização Visual**:
   - Transição completa do tema verde para **Azul Claro Brilhoso (Sky-400)**.
   - Adição de efeitos de brilho (glow) e sombras customizadas para destacar dados concluídos.
5. **Responsividade Mobile**:
   - Ajuste de modais de detalhes para telas pequenas.
   - Implementação de fechamento por clique fora e barras de rolagem internas.
   - Botões de fechar e de ação redimensionados para toque.
6. **Integração Google Sheets**:
   - Criação de um utilitário para converter links de compartilhamento do Sheets em links de exportação CSV (`/export?format=csv&gid=...`).
   - Sincronização automática ao carregar a página.

---

## 3. Instruções para Alteração Futura (Guia para outra IA ou Dev)

### Como alterar dados da planilha:
O sistema busca as colunas específicas. Caso precise mudar a estrutura da planilha:
- Vá em `src/lib/csvParser.ts`.
- Ajuste os nomes dos campos para bater com o cabeçalho da sua planilha.
- O sistema usa mapeamento rigoroso (letras maiúsculas e minúsculas importam).

### Como alterar as cores:
As cores são gerenciadas via Tailwind no arquivo `src/index.css` (temas base) e diretamente nos arquivos `.tsx` usando classes `sky-400`, `sky-500`, `brand-navy`, etc.
- Para uma Mudança Global: Altere as variáveis `--color-...` no `@theme` dentro de `src/index.css`.

### Como alterar o link padrão:
- **Estudos Operacionais**: Edite a variável `DEFAULT_URL` em `src/components/Dashboard.tsx`.
- **Implantação de OPM**: Edite a variável `DEFAULT_URL` em `src/components/AdminDashboard.tsx`.

---

## 4. Guia de Deploy para Vercel

Se você deseja colocar este site no ar de forma permanente usando o Vercel, siga este guia:

### Requisitos:
- Conta no [Vercel](https://vercel.com).
- Node.js instalado no seu computador.

### Via PowerShell / Prompt de Comando:
1. **Instale o Vercel CLI**:
   ```powershell
   npm install -g vercel
   ```
2. **Faça Login na sua conta**:
   ```powershell
   vercel login
   ```
   *Siga as instruções no navegador.*
3. **Acesse a pasta do projeto**:
   ```powershell
   cd "Caminho/Para/Sua/Pasta/do/Projeto"
   ```
4. **Inicie o Deploy**:
   ```powershell
   vercel
   ```
5. **Configurações durante o deploy**:
   - *Set up and deploy?* Yes
   - *Which scope?* Sua conta
   - *Link to existing project?* No
   - *Project name?* pm3-estudos
   - *In which directory?* ./
   - *Want to modify settings?* No

### Dica para VS Code:
Abra o terminal integrado (`Ctrl + Shift + '`) e execute os comandos acima diretamente de lá.

---

## 5. Estrutura de Arquivos
- `/src/App.tsx`: Gerencia as abas (Operacional vs Administrativo).
- `/src/components/Dashboard.tsx`: Lógica e UI da aba Operacional.
- `/src/components/AdminDashboard.tsx`: Lógica e UI da aba Implantação.
- `/src/lib/csvParser.ts`: O "motor" que lê a sua planilha.
- `/src/types.ts`: Definição de como cada dado deve ser estruturado.

---
**Nota Final**: O sistema foi projetado para ser resiliente a erros de rede e formatos de planilha variados, mas sempre prefira publicar a planilha como CSV para máxima performance.