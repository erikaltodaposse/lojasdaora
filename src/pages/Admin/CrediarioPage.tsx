import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { Search, Plus, Edit, Trash2, Filter, DollarSign, User, Phone, Calendar, TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
// @ts-ignore
import { faker } from '@faker-js/faker';

interface Crediarista {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  endereco: string;
  limiteTotal: number;
  limiteDisponivel: number;
  dividaAtual: number;
  status: 'ativo' | 'inativo' | 'bloqueado';
  dataCadastro: string;
  ultimaAtualizacao: string;
}

interface FormData {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  endereco: string;
  limiteTotal: number;
}

export default function CrediarioPage() {
  const [crediaristas, setCrediaristas] = useState<Crediarista[]>([]);
  const [filtro, setFiltro] = useState('');
  const [ordenarPor, setOrdenarPor] = useState<'nome' | 'divida' | 'limite' | 'status'>('nome');
  const [ordem, setOrdem] = useState<'asc' | 'desc'>('asc');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    nome: '',
    cpf: '',
    telefone: '',
    email: '',
    endereco: '',
    limiteTotal: 1000
  });

  // Inicializar com dados mockados
  useEffect(() => {
    const mockData: Crediarista[] = Array.from({ length: 8 }, () => ({
      id: faker.string.uuid(),
      nome: faker.person.fullName(),
      cpf: faker.string.numeric(11),
      telefone: faker.phone.number(),
      email: faker.internet.email(),
      endereco: faker.location.streetAddress(),
      limiteTotal: faker.number.int({ min: 500, max: 5000 }),
      limiteDisponivel: faker.number.int({ min: 0, max: 4000 }),
      dividaAtual: faker.number.int({ min: 0, max: 2000 }),
      status: faker.helpers.arrayElement(['ativo', 'inativo', 'bloqueado']),
      dataCadastro: faker.date.past().toLocaleDateString('pt-BR'),
      ultimaAtualizacao: faker.date.recent().toLocaleDateString('pt-BR')
    }));
    setCrediaristas(mockData);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      // Editar
      setCrediaristas(prev => prev.map(c => 
        c.id === editingId 
          ? { ...c, ...formData, ultimaAtualizacao: new Date().toLocaleDateString('pt-BR') }
          : c
      ));
      toast.success('Crediarista atualizado com sucesso!');
    } else {
      // Criar novo
      const novoCrediarista: Crediarista = {
        id: faker.string.uuid(),
        ...formData,
        limiteDisponivel: formData.limiteTotal,
        dividaAtual: 0,
        status: 'ativo',
        dataCadastro: new Date().toLocaleDateString('pt-BR'),
        ultimaAtualizacao: new Date().toLocaleDateString('pt-BR')
      };
      setCrediaristas([...crediaristas, novoCrediarista]);
      toast.success('Crediarista cadastrado com sucesso!');
    }
    
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      cpf: '',
      telefone: '',
      email: '',
      endereco: '',
      limiteTotal: 1000
    });
    setEditingId(null);
    setShowModal(false);
  };

  const handleEdit = (crediarista: Crediarista) => {
    setFormData({
      nome: crediarista.nome,
      cpf: crediarista.cpf,
      telefone: crediarista.telefone,
      email: crediarista.email,
      endereco: crediarista.endereco,
      limiteTotal: crediarista.limiteTotal
    });
    setEditingId(crediarista.id);
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este crediarista?')) {
      setCrediaristas(prev => prev.filter(c => c.id !== id));
      toast.success('Crediarista excluído com sucesso!');
    }
  };

  const handleStatusChange = (id: string, status: Crediarista['status']) => {
    setCrediaristas(prev => prev.map(c => 
      c.id === id ? { ...c, status, ultimaAtualizacao: new Date().toLocaleDateString('pt-BR') } : c
    ));
    toast.success('Status atualizado com sucesso!');
  };

  const handleLimiteChange = (id: string, novoLimite: number) => {
    setCrediaristas(prev => prev.map(c => 
      c.id === id 
        ? { 
            ...c, 
            limiteTotal: novoLimite,
            limiteDisponivel: novoLimite - c.dividaAtual,
            ultimaAtualizacao: new Date().toLocaleDateString('pt-BR')
          } 
        : c
    ));
    toast.success('Limite atualizado com sucesso!');
  };

  const filteredCrediaristas = crediaristas
    .filter(c => 
      c.nome.toLowerCase().includes(filtro.toLowerCase()) ||
      c.cpf.includes(filtro) ||
      c.telefone.includes(filtro) ||
      c.email.toLowerCase().includes(filtro.toLowerCase())
    )
    .sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;
      
      switch (ordenarPor) {
        case 'nome':
          aValue = a.nome;
          bValue = b.nome;
          break;
        case 'divida':
          aValue = a.dividaAtual;
          bValue = b.dividaAtual;
          break;
        case 'limite':
          aValue = a.limiteTotal;
          bValue = b.limiteTotal;
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        default:
          aValue = a.nome;
          bValue = b.nome;
      }
      
      if (typeof aValue === 'string') {
        return ordem === 'asc' ? aValue.localeCompare(bValue as string) : (bValue as string).localeCompare(aValue);
      }
      
      return ordem === 'asc' ? (aValue as number) - (bValue as number) : (bValue as number) - (aValue as number);
    });

  const totalCrediaristas = crediaristas.length;
  const totalDivida = crediaristas.reduce((sum, c) => sum + c.dividaAtual, 0);
  const totalLimite = crediaristas.reduce((sum, c) => sum + c.limiteTotal, 0);

  return (
    <Layout title="Gestão de Crediaristas" showBackButton backTo="/admin">
      <div className="space-y-6">
        {/* Header com estatísticas */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-orange-200"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-xl">
                <User className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Gestão de Crediaristas</h2>
                <p className="text-gray-600">Gerencie seus clientes de crediário</p>
              </div>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Novo Crediarista
            </button>
          </div>
        </motion.div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Total Crediaristas', value: totalCrediaristas, icon: User, color: 'blue' },
            { title: 'Dívida Total', value: `R$ ${totalDivida.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: TrendingDown, color: 'red' },
            { title: 'Limite Total', value: `R$ ${totalLimite.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: TrendingUp, color: 'green' }
          ].map((kpi, index) => (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-orange-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{kpi.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-${kpi.color}-100`}>
                  <kpi.icon className={`h-6 w-6 text-${kpi.color}-600`} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Filtros e Busca */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-orange-200"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar crediarista..."
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={ordenarPor}
              onChange={(e) => setOrdenarPor(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="nome">Nome</option>
              <option value="divida">Dívida</option>
              <option value="limite">Limite</option>
              <option value="status">Status</option>
            </select>
            <select
              value={ordem}
              onChange={(e) => setOrdem(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="asc">Crescente</option>
              <option value="desc">Decrescente</option>
            </select>
            <button
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filtrar
            </button>
          </div>
        </motion.div>

        {/* Tabela de Crediaristas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-orange-200"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Nome</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">CPF</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Telefone</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Limite</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Dívida</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredCrediaristas.map((crediarista) => (
                  <tr key={crediarista.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-900">{crediarista.nome}</p>
                        <p className="text-sm text-gray-600">{crediarista.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-900">{crediarista.cpf}</td>
                    <td className="py-3 px-4 text-gray-900">{crediarista.telefone}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-900">R$ {crediarista.limiteTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                        <button
                          onClick={() => {
                            const novoLimite = prompt('Novo limite:', crediarista.limiteTotal.toString());
                            if (novoLimite && !isNaN(Number(novoLimite))) {
                              handleLimiteChange(crediarista.id, Number(novoLimite));
                            }
                          }}
                          className="text-blue-500 hover:text-blue-700 text-sm"
                        >
                          <Edit className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-red-600 font-medium">
                      R$ {crediarista.dividaAtual.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={crediarista.status}
                        onChange={(e) => handleStatusChange(crediarista.id, e.target.value as Crediarista['status'])}
                        className={`px-2 py-1 rounded text-xs ${
                          crediarista.status === 'ativo' ? 'bg-green-100 text-green-800' :
                          crediarista.status === 'inativo' ? 'bg-gray-100 text-gray-800' :
                          'bg-red-100 text-red-800'
                        }`}
                      >
                        <option value="ativo">Ativo</option>
                        <option value="inativo">Inativo</option>
                        <option value="bloqueado">Bloqueado</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(crediarista)}
                          className="text-blue-500 hover:text-blue-700"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(crediarista.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Modal de Cadastro/Edição */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">
                {editingId ? 'Editar Crediarista' : 'Novo Crediarista'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">CPF *</label>
                  <input
                    type="text"
                    required
                    value={formData.cpf}
                    onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="000.000.000-00"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Telefone *</label>
                  <input
                    type="text"
                    required
                    value={formData.telefone}
                    onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="(00) 00000-0000"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Endereço</label>
                  <input
                    type="text"
                    value={formData.endereco}
                    onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Limite Total (R$)</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    required
                    value={formData.limiteTotal}
                    onChange={(e) => setFormData({ ...formData, limiteTotal: Number(e.target.value) })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    {editingId ? 'Atualizar' : 'Cadastrar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}