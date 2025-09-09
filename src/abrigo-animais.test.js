import { AbrigoAnimais } from "./abrigo-animais";

describe('Abrigo de Animais', () => {

  test('Deve rejeitar animal inválido', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('CAIXA,RATO', 'RATO,BOLA', 'Lulu');
    expect(resultado.erro).toBe('Animal inválido');
    expect(resultado.lista).toBeFalsy();
  });

  test('Deve encontrar pessoa para um animal', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,BOLA', 'RATO,NOVELO', 'Rex,Fofo');
    expect(resultado.lista[0]).toBe('Fofo - abrigo');
    expect(resultado.lista[1]).toBe('Rex - pessoa 1');
    expect(resultado.lista.length).toBe(2);
    expect(resultado.erro).toBeFalsy();
  });

  test('Deve encontrar pessoa para um animal intercalando brinquedos', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('BOLA,LASER',
      'BOLA,NOVELO,RATO,LASER', 'Mimi,Fofo,Rex,Bola');

    expect(resultado.lista[0]).toBe('Bola - abrigo');
    expect(resultado.lista[1]).toBe('Fofo - pessoa 2');
    expect(resultado.lista[2]).toBe('Mimi - pessoa 1');
    expect(resultado.lista[3]).toBe('Rex - abrigo');
    expect(resultado.lista.length).toBe(4);
    expect(resultado.erro).toBeFalsy();
  });
  test('Deve desqualificar pessoa pela regra do gato se tiver brinquedo de outro gato', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'BOLA,RATO,LASER', 
      '',                
      'Mimi'             
    );
    expect(resultado.lista[0]).toBe('Mimi - abrigo');
    expect(resultado.lista.length).toBe(1);
  });
  it('deve atribuir 3 animais à Pessoa 1 e o 4º ao abrigo por excesso de limite', () => {
    const abrigo = new AbrigoAnimais();
    
    
    const brinquedosPessoa1 = 'LASER,RATO,BOLA,CAIXA,NOVELO'; 
    const brinquedosPessoa2 = '';
    const ordemAnimais = 'Rex,Bola,Bebe,Zero';

    const resultado = abrigo.encontraPessoas(brinquedosPessoa1, brinquedosPessoa2, ordemAnimais);
    const listaOrdenada = resultado.lista.sort();

    
    const adocoesPessoa1 = resultado.lista.filter(res => res.endsWith('pessoa 1'));
    expect(adocoesPessoa1.length).toBe(3);

    
    expect(listaOrdenada[0]).toBe('Bebe - pessoa 1'); 
    expect(listaOrdenada[1]).toBe('Bola - pessoa 1'); 
    expect(listaOrdenada[2]).toBe('Rex - pessoa 1');  
    expect(listaOrdenada[3]).toBe('Zero - abrigo');   
  });

  test('Deve enviar Loco para o abrigo se ele não tiver companhia', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'SKATE,RATO',
      '',
      'Loco'
    );
    expect(resultado.lista[0]).toBe('Loco - abrigo');
  });

  test('Deve permitir a adoção de Loco se ele tiver companhia da mesma pessoa', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'SKATE,RATO,BOLA', 
      '',
      'Loco,Rex'
    );
    expect(resultado.lista).toContain('Loco - pessoa 1');
    expect(resultado.lista).toContain('Rex - pessoa 1');
  });

  test('Deve rejeitar lista de brinquedos duplicados para uma pessoa', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'BOLA,LASER,BOLA', 
      'RATO',
      'Mimi'
    );
    expect(resultado.erro).toBe('Brinquedo inválido');
  });

  test('Deve lidar corretamente com entradas vazias sem causar erro', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      '', '', ''
    );
    expect(resultado.lista).toEqual([]);
    expect(resultado.erro).toBeFalsy();
  });
});
