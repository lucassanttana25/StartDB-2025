class AbrigoAnimais {

  constructor() {
    this.animaisDisponiveis = {
      'Rex': { nomeCompleto: 'Rexcão', brinquedos: ['RATO', 'BOLA'], tipo: 'cao' },
      'Mimi': { nomeCompleto: 'Mimigato', brinquedos: ['BOLA', 'LASER'], tipo: 'gato' },
      'Fofo': { nomeCompleto: 'Fofogato', brinquedos: ['BOLA', 'RATO', 'LASER'], tipo: 'gato' },
      'Zero': { nomeCompleto: 'Zerogato', brinquedos: ['RATO', 'BOLA'], tipo: 'gato' },
      'Bola': { nomeCompleto: 'Bolacão', brinquedos: ['CAIXA', 'NOVELO'], tipo: 'cao' },
      'Bebe': { nomeCompleto: 'Bebecão', brinquedos: ['LASER', 'RATO', 'BOLA'], tipo: 'cao' },
      'Loco': { nomeCompleto: 'Locojabuti', brinquedos: ['SKATE', 'RATO'], tipo: 'jabuti', regraEspecial: 'companhia' }
    };
    this.brinquedosValidos = new Set(['RATO', 'BOLA', 'LASER', 'CAIXA', 'NOVELO', 'SKATE']);
    this.brinquedosDeGatos = new Set();
    for (const key in this.animaisDisponiveis) {
      const animal = this.animaisDisponiveis[key];
      if (animal.tipo === 'gato') {
        animal.brinquedos.forEach(brinquedo => this.brinquedosDeGatos.add(brinquedo));
      }
    }
  }

  encontraPessoas(brinquedosPessoa1, brinquedosPessoa2, ordemAnimais) {
    const animaisInput = ordemAnimais ? ordemAnimais.split(',').map(s => s.trim()).filter(Boolean) : [];
    const brinquedosP1 = brinquedosPessoa1 ? brinquedosPessoa1.split(',').map(s => s.trim()).filter(Boolean) : [];
    const brinquedosP2 = brinquedosPessoa2 ? brinquedosPessoa2.split(',').map(s => s.trim()).filter(Boolean) : [];
    const erroValidacao = this._validarEntradas(animaisInput, brinquedosP1, brinquedosP2);
    if (erroValidacao) return erroValidacao;
    if (animaisInput.length === 0) return { lista: [] };

    const adocoesElegiveis = new Map();
    for (const nomeAnimal of animaisInput) {
      const animal = this.animaisDisponiveis[nomeAnimal];
      const podeP1 = this._pessoaPodeAdotar(brinquedosP1, animal);
      if (podeP1) {
        adocoesElegiveis.set(nomeAnimal, 'pessoa 1');
      } else {
        const podeP2 = this._pessoaPodeAdotar(brinquedosP2, animal);
        if (podeP2) {
          adocoesElegiveis.set(nomeAnimal, 'pessoa 2');
        } else {
          adocoesElegiveis.set(nomeAnimal, 'abrigo');
        }
      }
    }

    const adocoesFinais = new Map();
    let contagemP1 = 0;
    let contagemP2 = 0;
    const LIMITE_ADOCAO = 3;

    const animaisSemLoco = animaisInput.filter(nome => nome !== 'Loco');
    for (const nomeAnimal of animaisSemLoco) {
      const statusElegivel = adocoesElegiveis.get(nomeAnimal);
      let donoFinal = 'abrigo';

      if (statusElegivel === 'pessoa 1') {
        if (contagemP1 < LIMITE_ADOCAO) {
          donoFinal = 'pessoa 1';
          contagemP1++;
        } else {
          const animal = this.animaisDisponiveis[nomeAnimal];
          const podeP2 = this._pessoaPodeAdotar(brinquedosP2, animal);
          if (podeP2 && contagemP2 < LIMITE_ADOCAO) {
            donoFinal = 'pessoa 2';
            contagemP2++;
          }
        }
      } else if (statusElegivel === 'pessoa 2') {
        if (contagemP2 < LIMITE_ADOCAO) {
          donoFinal = 'pessoa 2';
          contagemP2++;
        }
      }
      adocoesFinais.set(nomeAnimal, donoFinal);
    }
    
    if (animaisInput.includes('Loco')) {
        const statusElegivel = adocoesElegiveis.get('Loco');
        let donoFinalLoco = 'abrigo';

        if (statusElegivel === 'pessoa 1') {
            if (contagemP1 < LIMITE_ADOCAO && contagemP1 > 0) {
                donoFinalLoco = 'pessoa 1';
                contagemP1++;
            } else {
                const animalLoco = this.animaisDisponiveis['Loco'];
                const podeP2 = this._pessoaPodeAdotar(brinquedosP2, animalLoco);
                if (podeP2 && contagemP2 < LIMITE_ADOCAO && contagemP2 > 0) {
                    donoFinalLoco = 'pessoa 2';
                    contagemP2++;
                }
            }
        } else if (statusElegivel === 'pessoa 2') {
            if (contagemP2 < LIMITE_ADOCAO && contagemP2 > 0) {
                donoFinalLoco = 'pessoa 2';
                contagemP2++;
            }
        }
        adocoesFinais.set('Loco', donoFinalLoco);
    }

    const resultados = animaisInput.map(nome => `${nome} - ${adocoesFinais.get(nome)}`);
    return { lista: resultados.sort() };
  }

  _validarEntradas(animais, brinquedos1, brinquedos2) {
    if (new Set(animais).size !== animais.length || animais.some(nome => !this.animaisDisponiveis[nome])) {
      return { erro: 'Animal inválido' };
    }
    const todosBrinquedos = [...brinquedos1, ...brinquedos2];
    if (todosBrinquedos.some(brinquedo => !this.brinquedosValidos.has(brinquedo))) {
      return { erro: 'Brinquedo inválido' };
    }
    if (new Set(brinquedos1).size !== brinquedos1.length || new Set(brinquedos2).size !== brinquedos2.length) {
      return { erro: 'Brinquedo inválido' };
    }
    return null;
  }

  _pessoaPodeAdotar(brinquedosPessoa, animal) {
    const passouNaChecagemPrincipal = this._temBrinquedosNaOrdem(brinquedosPessoa, animal);
    if (!passouNaChecagemPrincipal) return false;
    if (animal.tipo === 'gato') {
      const brinquedosDoGatoAtual = new Set(animal.brinquedos);
      for (const brinquedoDaPessoa of brinquedosPessoa) {
        const eBrinquedoDeOutroGato = this.brinquedosDeGatos.has(brinquedoDaPessoa);
        const naoPertenceAoGatoAtual = !brinquedosDoGatoAtual.has(brinquedoDaPessoa);
        if (naoPertenceAoGatoAtual && eBrinquedoDeOutroGato) {
          return false;
        }
      }
    }
    return true;
  }

  _temBrinquedosNaOrdem(brinquedosPessoa, animal) {
    const brinquedosExigidos = animal.brinquedos;
    if (animal.regraEspecial === 'companhia') {
      const brinquedosPessoaSet = new Set(brinquedosPessoa);
      return brinquedosExigidos.every(b => brinquedosPessoaSet.has(b));
    }
    let indiceExigido = 0;
    for (const brinquedo of brinquedosPessoa) {
      if (brinquedo === brinquedosExigidos[indiceExigido]) {
        indiceExigido++;
      }
      if (indiceExigido === brinquedosExigidos.length) return true;
    }
    return false;
  }
}

export { AbrigoAnimais as AbrigoAnimais };