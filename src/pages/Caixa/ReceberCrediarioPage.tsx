import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { Search, DollarSign, User, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
// @ts-ignore
import { faker } from '@faker-js/faker';

interface Cliente {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  dividaAtual: number;
  limiteTotal: number;
  limiteDisponivel: number;
  parcelas: Parcela[];
}

interface Parcela {
  id: string;
  numero: number;
  valor: number;
  dataVencimento: string;
  dataPagamento?: string;
  status: 'pendente' | 'paga' | 'atrasada';
}

export default function ReceberCrediarioPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clienteSelecionado, setClienteSelecionado] = useState<Cliente | null>(null);
  const [busca, setBusca] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [parcelaSelecionada, setParcelaSelecionada] = useState<Parcela | null>(null);
  const [valorPagamento, setValorPagamento] = useState('');
  const [formaPagamento, setFormaPagamento] = useState('dinheiro');

  // Inicializar com dados mockados
  useEffect(() => {
    const mockClientes: Cliente[] = Array.from({ length: 6 }, () => ({
      id: faker.string.uuid(),
      nome: faker.person.fullName(),
      cpf: faker.string.numeric(11),
      telefone: faker.phone.number(),
      dividaAtual: faker.number.int({ min: 100, max: 2000 }),
      limiteTotal: faker.number.int({ min: 1000, max: 5000 }),
      limiteDisponivel: faker.number.int({ min: 1000, max: 4000 }),
      parcelas: Array.from({ length: faker.number.int({ min: 2, max: 8 }) }, (_, i) => ({
        id: faker.string.uuid(),
        numero: i + 1,
        valor: faker.number.int({ min: 50, max: 300 }),
        dataVencimento: faker.date.future().toLocaleDateString('pt-BR'),
        status: faker.helpers.arrayElement(['pendente', 'paga', 'atrasada'])
      }))
    }));
    setClientes(mockClientes);
  }, []);

  const clientesFiltrados = clientes.filter(cliente =>
    cliente.nome.toLowerCase().includes(busca.toLowerCase()) ||
    cliente.cpf.includes(busca) ||
    cliente.telefone.includes(busca)
  );

  const handlePagamento = () => {
    if (!parcelaSelecionada || !valorPagamento) {
      toast.error('Preencha todos os campos');
      return;
    }

    const valor = parseFloat(valorPagamento);
    if (valor <= 0 || valor > parcelaSelecionada.valor) {
      toast.error('Valor inválido');
      return;
    }

    // Atualizar a parcela como paga
    if (clienteSelecionado) {
      const novoCliente = {
        ...clienteSelecionado,
        parcelas: clienteSelecionado.parcelas.map(p =>
          p.id === parcelaSelecionada.id
            ? { ...p, status: 'paga', dataPagamento: new Date().toLocaleDateString('pt-BR') }
            : p
        ),
        dividaAtual: clienteSelecionado.dividaAtual - valor,
        limiteDisponivel: clienteSelecionado.limiteDisponivel + valor
      };

      setClientes(prev => prev.map(c =>
        c.id === clienteSelecionado.id ? novoCliente : c
      ));
      setClienteSelecionado(novoCliente);

      toast.success(`Pagamento de R$ ${valor.toFixed(2)} registrado com sucesso!`);
      setShowModal(false);
      setValorPagamento('');
      setParcelaSelecionada(null);
    }
  };

  const parcelasPendentes = clienteSelecionado?.parcelas.filter(p => p.status !== 'paga') || [];

  return (
    <Layout title="Receber Crediário" showBackButton backTo="/caixa">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-orange-200"
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-100 rounded-xl">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Receber Crediário</h2>
              <p className="text-gray-600">Gerencie pagamentos de clientes com crediário</p>
            </div>
          </div>
        </motion.div>

        {/* Busca */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-orange-200"
        >
          <div className="relative">
            <Search className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar cliente por nome, CPF ou telefone..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </motion.div>

        {/* Lista de Clientes */}
        {!clienteSelecionado ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-orange-200"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Clientes com Crediário</h3>
            <div className="space-y-4">
              {clientesFiltrados.map((cliente, index) => (
                <motion.div
                  key={cliente.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setClienteSelecionado(cliente)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <User className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{cliente.nome}</p>
                        <p className="text-sm text-gray-600">CPF: {cliente.cpf}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Dívida Atual</p>
                      <p className="font-semibold text-red-600">R$ {cliente.dividaAtual.toFixed(2)}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {/* Informações do Cliente */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-orange-200"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{clienteSelecionado.nome}</h3>
                <button
                  onClick={() => setClienteSelecionado(null)}
                  className="text-sm text-purple-600 hover:text-purple-700"
                >
                  Voltar
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Dívida Total</p>
                  <p className="font-semibold text-red-600">R$ {clienteSelecionado.dividaAtual.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Limite Total</p>
                  <p className="font-semibold">R$ {clienteSelecionado.limiteTotal.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Limite Disponível</p>
                  <p className="font-semibold text-green-600">R$ {clienteSelecionado.limiteDisponivel.toFixed(2)}</p>
                </div>
              </div>
            </motion.div>

            {/* Parcelas Pendentes */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-orange-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Parcelas Pendentes</h3>
              <div className="space-y-3">
                {parcelasPendentes.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Nenhuma parcela pendente</p>
                ) : (
                  parcelasPendentes.map((parcela, index) => (
                    <motion.div
                      key={parcela.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {parcela.status === 'atrasada' ? (
                            <AlertCircle className="h-5 w-5 text-red-500" />
                          ) : (
                            <Calendar className="h-5 w-5 text-gray-400" />
                          )}
                          <div>
                            <p className="font-medium text-gray-900">
                              Parcela {parcela.numero} - R$ {parcela.valor.toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-600">
                              Vencimento: {parcela.dataVencimento}
                              {parcela.status === 'atrasada' && (
                                <span className="text-red-600 ml-2">- Atrasada</span>
                              )}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setParcelaSelecionada(parcela);
                            setValorPagamento(parcela.valor.toString());
                            setShowModal(true);
                          }}
                          className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                        >
                          Receber
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}

        {/* Modal de Pagamento */}
        {showModal && parcelaSelecionada && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md"
            >
              <h3 className="text-lg font-semibold mb-4">Registrar Pagamento</h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Cliente</p>
                  <p className="font-medium">{clienteSelecionado?.nome}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">Parcela</p>
                  <p className="font-medium">Parcela {parcelaSelecionada.numero}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Valor da Parcela</p>
                  <p className="text-xl font-bold text-purple-600">
                    R$ {parcelaSelecionada.valor.toFixed(2)}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valor do Pagamento
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={valorPagamento}
                    onChange={(e) => setValorPagamento(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="0,00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Forma de Pagamento
                  </label>
                  <select
                    value={formaPagamento}
                    onChange={(e) => setFormaPagamento(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="dinheiro">Dinheiro</option>
                    <option value="cartao">Cartão</option>
                    <option value="pix">PIX</option>
                  </select>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setValorPagamento('');
                      setParcelaSelecionada(null);
                    }}
                    className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handlePagamento}
                    className="flex-1 bg-purple-500 text-white py-3 rounded-lg hover:bg-purple-600 transition-colors"
                  >
                    Confirmar Pagamento
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </Layout>
  );
}