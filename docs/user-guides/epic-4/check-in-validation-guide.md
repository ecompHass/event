# Guia do Usuário: Validação de Check-in com QR Code

**Versão:** 1.0  
**Data:** 05/09/2025  
**Feature:** História 3.3 - Validação da Inscrição e Feedback em Tela

## Visão Geral

Esta funcionalidade permite que organizadores de eventos realizem check-in de participantes de forma rápida e segura usando QR Codes, com feedback visual imediato sobre o status da validação.

## Para Quem É Este Guia

- **Organizadores de eventos** que fazem check-in de participantes
- **Líderes de equipe** responsáveis pelo controle de entrada
- **Voluntários** designados para recepção de eventos

---

## Como Funciona o Check-in

### 1. Preparação

**Requisitos:**
- Dispositivo com câmera (smartphone, tablet, laptop)
- Conexão com internet estável
- Login realizado na plataforma como organizador do evento

### 2. Acessando o Scanner

1. **Login na plataforma** com suas credenciais de organizador
2. **Navegue até seu evento** na lista "Meus Eventos"
3. **Acesse a lista de inscritos** do evento
4. **Clique no botão "Scanner QR"** para ativar a câmera

---

## Processo de Check-in

### Passo 1: Preparar o Scanner

1. **Posicione o dispositivo** adequadamente
2. **Permita acesso à câmera** quando solicitado pelo navegador
3. **Aguarde a inicialização** do scanner (indicador "Iniciando câmera...")

### Passo 2: Escanear QR Code

1. **Solicite ao participante** para mostrar o QR Code do ingresso
2. **Posicione o código dentro da área demarcada** na tela
3. **Mantenha o dispositivo firme** até o reconhecimento automático
4. **Aguarde o processamento** (indicador "Processando check-in...")

### Passo 3: Interpretar o Resultado

O sistema apresentará um dos três possíveis resultados:

---

## Estados de Validação

### ✅ CHECK-IN VÁLIDO (Tela Verde)

**Aparência:**
- Fundo verde com ícone ✓
- Título: "Check-in Realizado!"
- Nome do participante exibido
- Horário do check-in registrado

**Significado:**
- QR Code é válido e autêntico
- Participante está inscrito no evento
- Check-in realizado pela primeira vez
- Entrada liberada com segurança

**Ações:**
- Botão "Próximo Check-in" (continua automaticamente em 3 segundos)
- Status do participante atualizado para "Presente"

---

### ⚠️ CHECK-IN DUPLICADO (Tela Amarela)

**Aparência:**
- Fundo amarelo/laranja com ícone ⚠️
- Título: "Já Realizado"
- Nome do participante exibido
- Mensagem: "Check-in já foi realizado anteriormente"

**Significado:**
- QR Code é válido e autêntico
- Participante já fez check-in anteriormente
- Possível tentativa de reentrada

**Ações Recomendadas:**
- Verificar com o participante se ele já entrou
- Considerar situações especiais (saída e retorno)
- Usar critério organizacional para liberação
- Botão "Tentar Novamente" para novo scan

---

### ❌ QR CODE INVÁLIDO (Tela Vermelha)

**Aparência:**
- Fundo vermelho com ícone ✕
- Título: "QR Code Inválido"
- Mensagem específica do erro

**Possíveis Causas:**
- QR Code não é do sistema e-vent
- Código adulterado ou danificado
- Participante não inscrito neste evento
- QR Code de outro evento

**Ações Recomendadas:**
- Solicitar ao participante outro QR Code
- Verificar se ele está inscrito no evento correto
- Consultar lista de inscritos manualmente
- Orientar sobre como obter ingresso válido
- Botão "Tentar Novamente" para novo scan

---

## Feedback Sonoro

### Configuração de Som

- **Som ativo por padrão** para melhor acessibilidade
- **Toggle de som** disponível na parte inferior da tela
- **Diferentes sons** para cada estado:
  - **Sucesso:** Dois tons ascendentes
  - **Duplicado:** Tom médio de alerta
  - **Inválido:** Tom grave de erro

### Gerenciando o Som

1. **Para desativar:** Clique no ícone 🔊 "Som ativo"
2. **Para reativar:** Clique no ícone 🔇 "Som desativado"
3. **Configuração salva** durante a sessão

---

## Resolução de Problemas

### Scanner Não Funciona

**Problema:** "Permissão de câmera negada"
**Solução:**
1. Clique no ícone de câmera na barra de endereço
2. Selecione "Sempre permitir"
3. Recarregue a página

**Problema:** "Erro ao acessar câmera"
**Soluções:**
- Feche outros aplicativos que usam a câmera
- Reinicie o navegador
- Tente outro dispositivo

### QR Code Não Reconhece

**Dicas:**
- **Iluminação adequada:** Evite contraluz ou sombras
- **Distância correta:** 10-30cm do dispositivo
- **Estabilidade:** Mantenha código e dispositivo firmes
- **Qualidade da imagem:** Evite códigos borrados ou danificados

### Conexão de Internet

**Sintomas:** Tempo de resposta longo ou erros de rede
**Soluções:**
- Verifique a conexão Wi-Fi/dados móveis
- Tente posição com melhor sinal
- Aguarde e tente novamente

---

## Boas Práticas

### Para Organizadores

1. **Teste o sistema** antes do evento com QR Codes reais
2. **Tenha dispositivos backup** prontos
3. **Treine a equipe** nos diferentes estados de validação
4. **Mantenha dispositivos carregados** durante o evento
5. **Prepare ambiente com boa iluminação** na entrada

### Para Eficiência

1. **Organize filas** para agilizar o processo
2. **Tenha processo alternativo** para problemas técnicos
3. **Monitore status da rede** durante o evento
4. **Mantenha lista impressa** como backup

### Para Segurança

1. **Apenas organizadores autorizados** podem fazer check-in
2. **Questione códigos suspeitos** (muito antigos, qualidade ruim)
3. **Documente ocorrências** especiais durante o evento
4. **Proteja acesso ao dispositivo** de check-in

---

## Recursos Avançados

### Controles de Tela

- **Botão "Fechar":** Encerra o scanner e retorna à lista
- **Botão "Tentar Novamente":** Reinicia o scanner para novo código
- **Auto-continuidade:** Check-ins válidos continuam automaticamente

### Informações Exibidas

- **Nome completo** do participante
- **Horário preciso** do check-in
- **Status de validação** claro e visual
- **Mensagens explicativas** para cada situação

---

## Suporte e Ajuda

### Durante o Evento

- Mantenha contato com suporte técnico
- Documente problemas recorrentes
- Use lista impressa como fallback

### Pós-Evento

- Relatórios de check-in disponíveis no painel
- Dados exportáveis para análise
- Métricas de participação em tempo real

---

## Glossary

**QR Code:** Código bidimensional que contém dados criptografados do ingresso  
**Check-in:** Processo de validar a presença do participante no evento  
**Scanner:** Interface de câmera para leitura de QR Codes  
**Organizador:** Usuário com permissões para gerenciar o evento  
**Feedback Visual:** Resposta colorida da interface (verde/amarelo/vermelho)  

---

**💡 Dica:** Mantenha este guia acessível durante o evento para consulta rápida da equipe!