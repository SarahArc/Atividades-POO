class Jogador {
    private _id: number;
    private _nome: string;
    private _vida: number;
    private _forcaAtaque: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number) {
        if (vida < 0 || vida > 100) {
            throw new Error("A vida deve estar entre 0 e 100.");
        }
        if (forcaAtaque <= 0) {
            throw new Error("A força de ataque deve ser positiva.");
        }
        this._id = id;
        this._nome = nome;
        this._vida = vida;
        this._forcaAtaque = forcaAtaque;
    }

    public get id(): number {
        return this._id;
    }

    public get nome(): string {
        return this._nome;
    }

    public set nome(nome: string) {
        this._nome = nome;
    }

    public get vida(): number {
        return this._vida;
    }

    public get forcaAtaque(): number {
        return this._forcaAtaque;
    }

    public atacar(adversario: Jogador): void {
        adversario.receberDano(this._forcaAtaque);
    }

    public receberDano(valor: number): void {
        if (valor <= 0) {
            return;
        }
        this._vida = this._vida - valor;
        if (this._vida < 0) {
            this._vida = 0;
        }
    }

    public estaVivo(): boolean {
        return this._vida > 0;
    }

    public recuperarVida(valor: number): void {
        if (valor <= 0) {
            return;
        }
        this._vida = this._vida + valor;
        if (this._vida > 100) {
            this._vida = 100;
        }
    }
}

class Guerreiro extends Jogador {
    private _bonusAtaque: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, bonusAtaque: number) {
        super(id, nome, vida, forcaAtaque);
        if (bonusAtaque < 0) {
            throw new Error("O bônus de ataque não pode ser negativo.");
        }
        this._bonusAtaque = bonusAtaque;
    }

    public get bonusAtaque(): number {
        return this._bonusAtaque;
    }

    public set bonusAtaque(bonusAtaque: number) {
        if (bonusAtaque >= 0) {
            this._bonusAtaque = bonusAtaque;
        }
    }

    public atacar(adversario: Jogador): void {
        super.atacar(adversario);
        adversario.receberDano(this._bonusAtaque);
    }
}

class Mago extends Jogador {
    private _mana: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, mana: number) {
        super(id, nome, vida, forcaAtaque);
        if (mana < 0 || mana > 100) {
            throw new Error("A mana deve estar entre 0 e 100.");
        }
        this._mana = mana;
    }

    public get mana(): number {
        return this._mana;
    }

    public atacar(adversario: Jogador): void {
        super.atacar(adversario);

        // com mana suficiente, ataca de novo (dobro do dano)
        if (this._mana >= 10) {
            super.atacar(adversario);
            this._mana -= 10;
        }
    }

    public recuperarMana(valor: number): void {
        if (valor <= 0) {
            return;
        }
        this._mana = this._mana + valor;
        if (this._mana > 100) {
            this._mana = 100;
        }
    }
}

class Jogo {
    private _jogadores: Jogador[] = [];

    public incluir(jogador: Jogador): boolean {
        if (this.consultar(jogador.id) !== null) {
            return false;
        }
        this._jogadores.push(jogador);
        return true;
    }

    public consultar(id: number): Jogador | null {
        for (const jogador of this._jogadores) {
            if (jogador.id === id) {
                return jogador;
            }
        }
        return null;
    }

    public excluir(id: number): boolean {
        let indice = -1;

        for (let i = 0; i < this._jogadores.length; i++) {
            if (this._jogadores[i]!.id === id) {
                indice = i;
                break;
            }
        }

        if (indice === -1) {
            return false;
        }

        // puxa os jogadores seguintes uma posição para trás
        for (let i = indice; i < this._jogadores.length - 1; i++) {
            this._jogadores[i] = this._jogadores[i + 1]!;
        }

        this._jogadores.pop();
        return true;
    }

    public batalhar(idAtacante: number, idAdversario: number): void {
        const atacante = this.consultar(idAtacante);
        const adversario = this.consultar(idAdversario);

        if (atacante === null || adversario === null || idAtacante === idAdversario) {
            return;
        }
        if (!atacante.estaVivo() || !adversario.estaVivo()) {
            return;
        }
        atacante.atacar(adversario); 
    }

    public contarJogadoresVivos(): number {
        return this.listarJogadoresVivos().length;
    }

    public listarJogadoresVivos(): Jogador[] {
        return this._jogadores.filter(jogador => jogador.estaVivo());
    }

    public recuperarMana(id: number, valor: number): void {
        const jogador = this.consultar(id);
        if (jogador instanceof Mago) {
            jogador.recuperarMana(valor);
        }
    }

    public consultarMaisForte(): Jogador | null {
        let maisForte: Jogador | null = null;

        for (const jogador of this.listarJogadoresVivos()) {
            if (maisForte === null || jogador.forcaAtaque > maisForte.forcaAtaque) {
                maisForte = jogador;
            }
        }
        return maisForte;
    }

}

// TESTES =====================
const jogo = new Jogo();
const arthur = new Jogador(1, "Arthur", 100, 15);
const thor = new Guerreiro(2, "Thor", 100, 20, 10);
const joao = new Mago(3, "Joao", 100, 15, 20);

jogo.incluir(arthur);
jogo.incluir(thor);
jogo.incluir(joao);

jogo.batalhar(1, 2);
console.log(`Arthur ataca Thor -> vida de Thor: ${thor.vida}`);

jogo.batalhar(2, 3);
console.log(`Thor ataca Joao -> vida de Joao: ${joao.vida}`);

jogo.batalhar(3, 1);
console.log(`Joao ataca Arthur -> vida de Arthur: ${arthur.vida}`);

jogo.batalhar(3, 1);
console.log(`Joao ataca Arthur (2a vez) -> vida de Arthur: ${arthur.vida}`);

jogo.batalhar(3, 1);
console.log(`Joao ataca Arthur (3a vez) -> vida de Arthur: ${arthur.vida}, mana: ${joao.mana}`);

jogo.batalhar(2, 1);
console.log(`Thor ataca Arthur -> vida de Arthur: ${arthur.vida}`);
const vidaAntes = thor.vida;
jogo.batalhar(1, 2);

if (thor.vida === vidaAntes) {
    console.log("Arthur tenta atacar Thor -> ataque não realizado");
} else {
    console.log("Arthur tenta atacar Thor -> ataque realizado");
}

console.log(`Jogadores vivos: ${jogo.contarJogadoresVivos()}`);
let nomes = "";

for (const jogador of jogo.listarJogadoresVivos()) {
    if (nomes !== "") {
        nomes += ", ";
    }
    nomes += jogador.nome;
}

console.log(`Lista de vivos: ${nomes}`);

jogo.recuperarMana(3, 30);
console.log(`Mana de Joao: ${joao.mana}`);

console.log(`Mais forte: ${jogo.consultarMaisForte()?.nome}`);

const incluiu = jogo.incluir(new Jogador(2, "Outro", 100, 10));

if (incluiu) {
    console.log("Incluir ID 2 repetido -> incluído");
} else {
    console.log("Incluir ID 2 repetido -> inclusão não realizada");
}

jogo.recuperarMana(2, 50);
console.log("Recuperar mana de Thor -> operação não realizada (não é mago)");