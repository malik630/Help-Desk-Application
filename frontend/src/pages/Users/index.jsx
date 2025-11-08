/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react'
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  Space,
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  InputNumber,
} from 'antd'
import {
  UserAddOutlined,
  EditOutlined,
  LockOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import api from '../../api/axios'

const { Option } = Select

const Users = () => {
  const [users, setUsers] = useState([])
  const [departments, setDepartments] = useState({
    enterprise: [],
    it: [],
  })
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [resetPasswordModalVisible, setResetPasswordModalVisible] =
    useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [form] = Form.useForm()
  const [resetForm] = Form.useForm()

  useEffect(() => {
    fetchUsers()
    fetchDepartments()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await api.get('/users')
      setUsers(response.data.users)
    } catch (error) {
      message.error('Erreur lors du chargement des utilisateurs')
    } finally {
      setLoading(false)
    }
  }

  const fetchDepartments = async () => {
    try {
      const [enterpriseRes, itRes] = await Promise.all([
        api.get('/departments/enterprise'),
        api.get('/departments/it'),
      ])
      setDepartments({
        enterprise: enterpriseRes.data.directions,
        it: itRes.data.departments,
      })
    } catch (error) {
      message.error('Erreur lors du chargement des départements')
    }
  }

  const handleCreateUser = async (values) => {
    try {
      console.log('🚀 Creating user with data:', values)

      // Nettoyer et valider les données
      const cleanedValues = {
        ...values,
        etage:
          values.etage === '' || values.etage === undefined
            ? null
            : parseInt(values.etage),
        numeroPoste: values.numeroPoste === '' ? null : values.numeroPoste,
        numeroTelephone:
          values.numeroTelephone === '' ? null : values.numeroTelephone,
      }

      // Validation supplémentaire côté client
      if (
        cleanedValues.etage !== null &&
        (cleanedValues.etage < 1 || cleanedValues.etage > 9)
      ) {
        message.error("L'étage doit être compris entre 1 et 9")
        return
      }

      console.log('🧹 Cleaned data:', cleanedValues)

      const response = await api.post('/auth/register', cleanedValues)

      console.log('✅ User created successfully')
      message.success('Utilisateur créé avec succès')
      setModalVisible(false)
      form.resetFields()
      fetchUsers()
    } catch (error) {
      console.log('❌ Error details:', error.response?.data)
      message.error(
        error.response?.data?.message || 'Erreur lors de la création',
      )
    }
  }

  const handleUpdateUser = async (values) => {
    try {
      await api.put(`/users/${editingUser.id}`, values)
      message.success('Utilisateur modifié avec succès')
      setModalVisible(false)
      form.resetFields()
      setEditingUser(null)
      fetchUsers()
    } catch (error) {
      message.error('Erreur lors de la modification')
    }
  }

  const handleResetPassword = async (values) => {
    try {
      await api.post(`/users/${editingUser.id}/reset-password`, values)
      message.success('Mot de passe réinitialisé avec succès')
      setResetPasswordModalVisible(false)
      resetForm.resetFields()
      setEditingUser(null)
    } catch (error) {
      message.error('Erreur lors de la réinitialisation')
    }
  }

  const getRoleColor = (role) => {
    const colors = {
      ADMINISTRATEUR: 'red',
      UTILISATEUR_PRIVILEGIE: 'blue',
      INTERVENANT: 'green',
      UTILISATEUR: 'default',
    }
    return colors[role] || 'default'
  }

  const getRoleLabel = (role) => {
    const labels = {
      ADMINISTRATEUR: 'Administrateur',
      UTILISATEUR_PRIVILEGIE: 'Utilisateur privilégié',
      INTERVENANT: 'Intervenant',
      UTILISATEUR: 'Utilisateur',
    }
    return labels[role] || role
  }

  const columns = [
    {
      title: 'Nom complet',
      key: 'fullName',
      render: (_, record) => `${record.prenom} ${record.nom}`,
      sorter: (a, b) =>
        `${a.prenom} ${a.nom}`.localeCompare(`${b.prenom} ${b.nom}`),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Rôle',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={getRoleColor(role)}>{getRoleLabel(role)}</Tag>
      ),
      filters: [
        { text: 'Administrateur', value: 'ADMINISTRATEUR' },
        { text: 'Utilisateur privilégié', value: 'UTILISATEUR_PRIVILEGIE' },
        { text: 'Intervenant', value: 'INTERVENANT' },
        { text: 'Utilisateur', value: 'UTILISATEUR' },
      ],
      onFilter: (value, record) => record.role === value,
    },
    {
      title: 'Département',
      key: 'department',
      render: (_, record) => {
        if (record.directionEntreprise) {
          return record.directionEntreprise.nomDirection
        }
        if (record.departementInformatique) {
          return record.departementInformatique.nomDepartement
        }
        return '-'
      },
    },
    {
      title: 'Statut',
      dataIndex: 'actif',
      key: 'actif',
      render: (actif) => (
        <Tag color={actif ? 'green' : 'red'}>{actif ? 'Actif' : 'Inactif'}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => {
              setEditingUser(record)
              form.setFieldsValue({
                nom: record.nom,
                prenom: record.prenom,
                numeroPoste: record.numeroPoste,
                numeroTelephone: record.numeroTelephone,
                etage: record.etage,
                actif: record.actif,
              })
              setModalVisible(true)
            }}
          >
            Modifier
          </Button>
          <Button
            icon={<LockOutlined />}
            onClick={() => {
              setEditingUser(record)
              setResetPasswordModalVisible(true)
            }}
          >
            Réinitialiser
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <h1>Gestion des Utilisateurs</h1>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            onClick={() => {
              setEditingUser(null)
              form.resetFields()
              setModalVisible(true)
            }}
          >
            Nouvel utilisateur
          </Button>
        </Col>
      </Row>

      <Card>
        <Table
          columns={columns}
          dataSource={users}
          loading={loading}
          rowKey="id"
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `Total ${total} utilisateurs`,
          }}
        />
      </Card>

      {/* Modal Créer/Modifier Utilisateur */}
      <Modal
        title={editingUser ? "Modifier l'utilisateur" : 'Créer un utilisateur'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
          setEditingUser(null)
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={editingUser ? handleUpdateUser : handleCreateUser}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="nom"
                label="Nom"
                rules={[{ required: true, message: 'Le nom est requis' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="prenom"
                label="Prénom"
                rules={[{ required: true, message: 'Le prénom est requis' }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>

          {!editingUser && (
            <>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: "L'email est requis" },
                  { type: 'email', message: 'Format email invalide' },
                ]}
              >
                <Input />
              </Form.Item>

              <Form.Item
                name="motDePasse"
                label="Mot de passe"
                rules={[
                  { required: true, message: 'Le mot de passe est requis' },
                ]}
              >
                <Input.Password />
              </Form.Item>

              <Form.Item
                name="role"
                label="Rôle"
                rules={[{ required: true, message: 'Le rôle est requis' }]}
              >
                <Select>
                  <Option value="UTILISATEUR">Utilisateur</Option>
                  <Option value="UTILISATEUR_PRIVILEGIE">
                    Utilisateur privilégié
                  </Option>
                  <Option value="INTERVENANT">Intervenant</Option>
                  <Option value="ADMINISTRATEUR">Administrateur</Option>
                </Select>
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="idDirEntreprise"
                    label="Direction d'entreprise"
                  >
                    <Select placeholder="Sélectionner">
                      {departments.enterprise.map((dir) => (
                        <Option key={dir.id} value={dir.id}>
                          {dir.nomDirection}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="idDeptInformatique"
                    label="Département informatique"
                  >
                    <Select placeholder="Sélectionner">
                      <Option value=""></Option>
                      {departments.it.map((dept) => (
                        <Option key={dept.id} value={dept.id}>
                          {dept.nomDepartement}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="numeroPoste" label="Numéro de poste">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="numeroTelephone" label="Téléphone">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="etage" label="Étage">
                <InputNumber
                  placeholder="Entre 1 et 9"
                  min={1}
                  max={9}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          {editingUser && (
            <Form.Item name="actif" label="Statut" valuePropName="checked">
              <Select>
                <Option value={true}>Actif</Option>
                <Option value={false}>Inactif</Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingUser ? 'Modifier' : 'Créer'}
              </Button>
              <Button
                onClick={() => {
                  setModalVisible(false)
                  form.resetFields()
                  setEditingUser(null)
                }}
              >
                Annuler
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Réinitialiser mot de passe */}
      <Modal
        title="Réinitialiser le mot de passe"
        open={resetPasswordModalVisible}
        onCancel={() => {
          setResetPasswordModalVisible(false)
          resetForm.resetFields()
          setEditingUser(null)
        }}
        footer={null}
      >
        <Form form={resetForm} layout="vertical" onFinish={handleResetPassword}>
          <Form.Item
            name="nouveauMotDePasse"
            label="Nouveau mot de passe"
            rules={[
              { required: true, message: 'Le nouveau mot de passe est requis' },
              {
                min: 6,
                message: 'Le mot de passe doit contenir au moins 6 caractères',
              },
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Réinitialiser
              </Button>
              <Button
                onClick={() => {
                  setResetPasswordModalVisible(false)
                  resetForm.resetFields()
                  setEditingUser(null)
                }}
              >
                Annuler
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Users
