import datetime
import os
from typing import List, Optional
from uuid import uuid4
import uuid

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String, Boolean, ForeignKey, DateTime, Text, Float, BigInteger, Numeric, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import sessionmaker, declarative_base, relationship, Session, joinedload
from passlib.context import CryptContext

# --- CONFIGURAÇÃO DE SEGURANÇA ---
pwd_context = CryptContext(schemes=["sha256_crypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

# --- CONFIGURAÇÃO DO BANCO DE DADOS ---
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://usuario:senha@localhost:5433/rasani_v1")

engine = create_engine(DATABASE_URL)

# Criar Schemas se não existirem
with engine.connect() as conn:
    conn.execute(text("CREATE SCHEMA IF NOT EXISTS core"))
    conn.execute(text("CREATE SCHEMA IF NOT EXISTS data"))
    conn.execute(text("CREATE SCHEMA IF NOT EXISTS form"))
    conn.commit()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# --- MODELOS DO BANCO DE DADOS (ORM) ---

# --- SCHEMA: core ---

class Usuario(Base):
    __tablename__ = "usuarios"
    __table_args__ = {"schema": "core"}

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    senha_hash = Column(String(255), nullable=False)
    cargo = Column(String(50)) # ex: 'Veterinario', 'Produtor'
    ativo = Column(Boolean, default=True)
    criado_em = Column(DateTime, server_default=text('now()'))

class Proprietario(Base):
    __tablename__ = "proprietarios"
    __table_args__ = {"schema": "core"}

    id = Column(Integer, primary_key=True, index=True)
    nome_razao_social = Column(String(150), nullable=False)
    cpf_cnpj = Column(String(20), unique=True, index=True, nullable=False)
    email_contato = Column(String(150), nullable=True)
    telefone_contato = Column(String(20), nullable=True)
    ativo = Column(Boolean, default=True)
    criado_em = Column(DateTime, server_default=text('now()'))
    
    # Relacionamentos
    fazendas = relationship("Fazenda", back_populates="proprietario")

class Fazenda(Base):
    __tablename__ = "fazendas"
    __table_args__ = {"schema": "core"}

    id = Column(Integer, primary_key=True, index=True)
    proprietario_id = Column(Integer, ForeignKey("core.proprietarios.id"))
    nome = Column(String(100), nullable=False)
    endereco_completo = Column(Text, nullable=True)
    cidade = Column(String(100))
    tamanho_hectares = Column(Numeric(10, 2), nullable=True)
    ativo = Column(Boolean, default=True)
    criado_em = Column(DateTime, server_default=text('now()'))

    proprietario = relationship("Proprietario", back_populates="fazendas")
    locais = relationship("Local", back_populates="fazenda")

class Local(Base):
    """Sub-divisões da fazenda (ex: Galpão 1, Maternidade)"""
    __tablename__ = "locais"
    __table_args__ = {"schema": "core"}

    id = Column(Integer, primary_key=True, index=True)
    fazenda_id = Column(Integer, ForeignKey("core.fazendas.id"))
    nome = Column(String(100), nullable=False) # Ex: 'Galpão A'
    
    fazenda = relationship("Fazenda", back_populates="locais")


# --- SCHEMA: data ---

class Avaliacao(Base):
    __tablename__ = "avaliacoes"
    __table_args__ = {"schema": "data"}

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    usuario_id = Column(Integer, ForeignKey("core.usuarios.id"))
    fazenda_id = Column(Integer, ForeignKey("core.fazendas.id"), nullable=True)
    local_id = Column(Integer, ForeignKey("core.locais.id"), nullable=True)
    
    data_realizacao = Column(DateTime, server_default=text('now()'))
    especie_foco = Column(String(50), nullable=False) # 'bovinos', 'suinos', etc.
    score_final = Column(Integer, nullable=False)
    nivel_risco_calculado = Column(String(50), nullable=False) # 'BAIXO', 'MODERADO', 'ELEVADO'
    flag_alerta_critico = Column(Boolean, default=False)
    recomendacao_gerada = Column(Text, nullable=True)

    # Relacionamentos
    respostas = relationship("RespostaDetalhada", back_populates="avaliacao")
    doencas = relationship("DoencaDetectada", back_populates="avaliacao")

class RespostaDetalhada(Base):
    __tablename__ = "respostas_detalhadas"
    __table_args__ = {"schema": "data"}

    id = Column(BigInteger, primary_key=True, index=True)
    avaliacao_id = Column(UUID(as_uuid=True), ForeignKey("data.avaliacoes.id"))
    tag_pergunta = Column(String(100), nullable=False) # ex: 'rx_control'
    valor_pontos = Column(Integer, nullable=False)
    
    avaliacao = relationship("Avaliacao", back_populates="respostas")

class DoencaDetectada(Base):
    __tablename__ = "doencas_detectadas"
    __table_args__ = {"schema": "data"}

    id = Column(Integer, primary_key=True, index=True)
    avaliacao_id = Column(UUID(as_uuid=True), ForeignKey("data.avaliacoes.id"))
    nome_doenca = Column(String(150), nullable=False)
    
    avaliacao = relationship("Avaliacao", back_populates="doencas")


# --- SCHEMA: form (Estrutura de Questionário - Legado/Futuro) ---

class Questionario(Base):
    __tablename__ = "questionarios"
    __table_args__ = {"schema": "form"}
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)

class Secao(Base):
    __tablename__ = "secoes"
    __table_args__ = {"schema": "form"}
    id = Column(Integer, primary_key=True, index=True)
    questionario_id = Column(Integer, ForeignKey("form.questionarios.id"))
    titulo = Column(String(100), nullable=False)

class Pergunta(Base):
    __tablename__ = "perguntas"
    __table_args__ = {"schema": "form"}
    id = Column(Integer, primary_key=True, index=True)
    secao_id = Column(Integer, ForeignKey("form.secoes.id"))
    texto = Column(Text, nullable=False)
    tag = Column(String(100), nullable=False)

class Opcao(Base):
    __tablename__ = "opcoes"
    __table_args__ = {"schema": "form"}
    id = Column(Integer, primary_key=True, index=True)
    pergunta_id = Column(Integer, ForeignKey("form.perguntas.id"))
    texto = Column(String(100), nullable=False)
    valor_pontos = Column(Integer, nullable=False)


# --- SCHEMAS PYDANTIC (Validação de Dados) ---

class LoginRequest(BaseModel):
    email: str
    password: str

class UserCreate(BaseModel):
    nome: str
    email: str
    password: str
    cargo: Optional[str] = "Produtor"

class UserResponse(BaseModel):
    id: int
    nome: str
    email: str
    cargo: Optional[str]

class RespostaItem(BaseModel):
    tag: str
    val: int

class DoencaItem(BaseModel):
    name: str
    points: int

class AvaliacaoCreate(BaseModel):
    usuario_id: int # Num sistema real, viria do Token JWT
    fazenda_id: int
    local_id: Optional[int] = None
    species: str
    score: int
    level: str
    text: str
    answers: dict # { "rx_control": 3, ... }
    diseases: dict # { "Mastite": 3, ... }

class ProprietarioCreate(BaseModel):
    nome_razao_social: str
    cpf_cnpj: str
    email_contato: Optional[str] = None
    telefone_contato: Optional[str] = None

class FazendaCreate(BaseModel):
    proprietario_id: int
    nome: str
    endereco_completo: Optional[str] = None
    cidade: str
    tamanho_hectares: Optional[float] = None

class LocalCreate(BaseModel):
    fazenda_id: int
    nome: str

# --- API FASTAPI ---

app = FastAPI(title="RASANI API", version="1.0.0")

# Configurar CORS (Permitir que o React acesse)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Em produção, especificar domínios
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependência para pegar Sessão do Banco
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- ROTAS ---

@app.get("/")
def read_root():
    return {"status": "online", "system": "RASANI API v1"}

@app.post("/api/avaliacoes/", status_code=status.HTTP_201_CREATED)
def criar_avaliacao(dados: AvaliacaoCreate, db: Session = Depends(get_db)):
    """
    Recebe o JSON do frontend React e salva no PostgreSQL
    """
    
    # 1. Verificar se é critico baseado nas respostas (Backend Double Check)
    is_critical = False
    if dados.answers.get("critical_drugs", 0) >= 10:
        is_critical = True
    
    # 2. Criar Objeto Avaliação (Cabeçalho)
    nova_avaliacao = Avaliacao(
        usuario_id=dados.usuario_id,
        fazenda_id=dados.fazenda_id,
        local_id=dados.local_id,
        especie_foco=dados.species,
        score_final=dados.score,
        nivel_risco_calculado=dados.level,
        flag_alerta_critico=is_critical,
        recomendacao_gerada=dados.text
    )
    
    db.add(nova_avaliacao)
    db.flush() # Gera o ID UUID antes de commitar
    
    # 3. Salvar Respostas Detalhadas
    for tag, valor in dados.answers.items():
        resposta_db = RespostaDetalhada(
            avaliacao_id=nova_avaliacao.id,
            tag_pergunta=tag,
            valor_pontos=valor
        )
        db.add(resposta_db)
        
    # 4. Salvar Doenças
    for nome, pontos in dados.diseases.items():
        doenca_db = DoencaDetectada(
            avaliacao_id=nova_avaliacao.id,
            nome_doenca=nome
            # Pontos não precisam ser salvos aqui se a lógica está no nome, 
            # mas poderíamos adicionar uma coluna 'pontos' na tabela se necessário
        )
        db.add(doenca_db)
        
    db.commit()
    db.refresh(nova_avaliacao)
    
    return {"id": str(nova_avaliacao.id), "status": "salvo com sucesso"}

@app.get("/api/fazendas/")
def listar_todas_fazendas(db: Session = Depends(get_db)):
    """Retorna todas as fazendas"""
    return db.query(Fazenda).all()

@app.get("/api/fazendas/{proprietario_id}")
def listar_fazendas(proprietario_id: int, db: Session = Depends(get_db)):
    """Retorna fazendas de um dono específico"""
    fazendas = db.query(Fazenda).filter(Fazenda.proprietario_id == proprietario_id).all()
    return fazendas

@app.get("/api/locais/")
def listar_todos_locais(db: Session = Depends(get_db)):
    """Retorna todos os locais"""
    return db.query(Local).all()

@app.get("/api/locais/{fazenda_id}")
def listar_locais(fazenda_id: int, db: Session = Depends(get_db)):
    """Retorna locais/setores de uma fazenda"""
    locais = db.query(Local).filter(Local.fazenda_id == fazenda_id).all()
    return locais

@app.get("/api/proprietarios/")
def listar_proprietarios(db: Session = Depends(get_db)):
    """Lista todos os proprietários"""
    return db.query(Proprietario).all()

@app.get("/api/avaliacoes/")
def listar_avaliacoes(db: Session = Depends(get_db)):
    """Lista as últimas avaliações realizadas com detalhes usando relacionamentos"""
    avaliacoes = db.query(Avaliacao).options(
        joinedload(Avaliacao.respostas),
        joinedload(Avaliacao.doencas)
    ).order_by(Avaliacao.data_realizacao.desc()).limit(50).all()
    
    resultado = []
    for a in avaliacoes:
        resultado.append({
            "id": str(a.id),
            "usuario_id": a.usuario_id,
            "fazenda_id": a.fazenda_id,
            "local_id": a.local_id,
            "data_realizacao": a.data_realizacao,
            "especie_foco": a.especie_foco,
            "score_final": a.score_final,
            "nivel_risco_calculado": a.nivel_risco_calculado,
            "flag_alerta_critico": a.flag_alerta_critico,
            "recomendacao_gerada": a.recomendacao_gerada,
            "respostas": [{"tag": r.tag_pergunta, "pontos": r.valor_pontos} for r in a.respostas],
            "doencas": [{"nome": d.nome_doenca} for d in a.doencas]
        })
        
    return resultado

@app.post("/api/proprietarios/", status_code=status.HTTP_201_CREATED)
def criar_proprietario(dados: ProprietarioCreate, db: Session = Depends(get_db)):
    """Cadastra um novo proprietário"""
    exists = db.query(Proprietario).filter(Proprietario.cpf_cnpj == dados.cpf_cnpj).first()
    if exists:
        raise HTTPException(status_code=400, detail="CPF/CNPJ já cadastrado")
    
    novo = Proprietario(**dados.model_dump())
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo

@app.post("/api/fazendas/", status_code=status.HTTP_201_CREATED)
def criar_fazenda(dados: FazendaCreate, db: Session = Depends(get_db)):
    """Cadastra uma nova fazenda"""
    novo = Fazenda(**dados.model_dump())
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo

@app.post("/api/locais/", status_code=status.HTTP_201_CREATED)
def criar_local(dados: LocalCreate, db: Session = Depends(get_db)):
    """Cadastra um novo local/setor numa fazenda"""
    novo = Local(**dados.model_dump())
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo

@app.post("/api/login/")
def login(dados: LoginRequest, db: Session = Depends(get_db)):
    """Valida as credenciais do usuário"""
    usuario = db.query(Usuario).filter(Usuario.email == dados.email).first()
    
    if not usuario or not verify_password(dados.password, usuario.senha_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail ou senha incorretos",
        )
    
    if not usuario.ativo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuário inativo",
        )

    return {
        "id": usuario.id,
        "nome": usuario.nome,
        "email": usuario.email,
        "cargo": usuario.cargo
    }

@app.post("/api/usuarios/", status_code=status.HTTP_201_CREATED)
def registrar_usuario(dados: UserCreate, db: Session = Depends(get_db)):
    """Cria um novo usuário no sistema"""
    # Verificar se email já existe
    exists = db.query(Usuario).filter(Usuario.email == dados.email).first()
    if exists:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Este e-mail já está cadastrado"
        )
    
    # Criar novo usuário com senha hashed
    novo_usuario = Usuario(
        nome=dados.nome,
        email=dados.email,
        senha_hash=get_password_hash(dados.password),
        cargo=dados.cargo,
        ativo=True
    )
    
    try:
        db.add(novo_usuario)
        db.commit()
        db.refresh(novo_usuario)
        
        return {
            "id": novo_usuario.id,
            "nome": novo_usuario.nome,
            "email": novo_usuario.email,
            "cargo": novo_usuario.cargo
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro ao criar usuário: {str(e)}"
        )

# Nota: Em produção, usar Alembic para migrações
Base.metadata.create_all(bind=engine)

# Seed inicial de usuário admin
def seed_admin():
    db = SessionLocal()
    try:
        admin_email = "admin@rasani.com"
        exists = db.query(Usuario).filter(Usuario.email == admin_email).first()
        if not exists:
            hashed_pw = get_password_hash("admin123")
            new_admin = Usuario(
                nome="Administrador Rasani",
                email=admin_email,
                senha_hash=hashed_pw,
                cargo="Administrador",
                ativo=True
            )
            db.add(new_admin)
            db.commit()
            print("Usuário Admin padrão criado: admin@rasani.com / admin123")
    except Exception as e:
        print(f"Erro no seed: {e}")
    finally:
        db.close()

seed_admin()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)