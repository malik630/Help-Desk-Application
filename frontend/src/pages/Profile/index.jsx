import React, { useState, useEffect } from 'react'
import {
  Card,
  Row,
  Col,
  Descriptions,
  Avatar,
  Tag,
  Button,
  Modal,
  Form,
  Input,
  message,
  Typography,
  Divider,
  Space,
  Spin,
  Alert,
} from 'antd'
import {
  UserOutlined,
  EditOutlined,
  MailOutlined,
  PhoneOutlined,
  HomeOutlined,
  ApartmentOutlined,
  IdcardOutlined,
  CalendarOutlined,
  LockOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../api/axios'

const { Title, Text } = Typography
const { Password } = Input

const Profile = () => {
  const [profileData, setProfileData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [passwordModalVisible, setPasswordModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [passwordForm] = Form.useForm()

  // eslint-disable-next-line no-unused-vars
  const { user, updateUser } = useAuth()

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await api.get('/auth/profile')
      setProfileData(response.data.user)
    } catch (error) {
      message.error('Erreur lors du chargement du profil')
      console.error('Fetch profile error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditProfile = () => {
    if (profileData) {
      form.setFieldsValue({
        nom: profileData.nom,
        prenom: profileData.prenom,
        email: profileData.email,
        numeroPoste: profileData.numeroPoste,
        numeroTelephone: profileData.numeroTelephone,
        etage: profileData.etage,
      })
      setEditModalVisible(true)
    }
  }

  const handleEditModalCancel = () => {
    setEditModalVisible(false)
    form.resetFields()
  }

  const handlePasswordModalCancel = () => {
    setPasswordModalVisible(false)
    passwordForm.resetFields()
  }

  const handleUpdateProfile = async () => {
    try {
      const values = await form.validateFields()

      const response = await api.put('/auth/profile', values)

      message.success('Profil mis à jour avec succès')
      setProfileData(response.data.user)

      // Mettre à jour le contexte utilisateur
      if (updateUser) {
        updateUser(response.data.user)
      }

      setEditModalVisible(false)
      form.resetFields()
    } catch (error) {
      if (error.response?.data?.message) {
        message.error(error.response.data.message)
      } else {
        message.error('Erreur lors de la mise à jour du profil')
      }
    }
  }

  const handleChangePassword = async () => {
    try {
      const values = await passwordForm.validateFields()

      await api.put('/auth/change-password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })

      message.success('Mot de passe modifié avec succès')
      setPasswordModalVisible(false)
      passwordForm.resetFields()
    } catch (error) {
      if (error.response?.data?.message) {
        message.error(error.response.data.message)
      } else {
        message.error('Erreur lors de la modification du mot de passe')
      }
    }
  }

  const getRoleColor = (role) => {
    const colors = {
      UTILISATEUR: 'blue',
      INTERVENANT: 'green',
      UTILISATEUR_PRIVILEGIE: 'orange',
      ADMINISTRATEUR: 'red',
    }
    return colors[role] || 'default'
  }

  const getRoleLabel = (role) => {
    const labels = {
      UTILISATEUR: 'Utilisateur',
      INTERVENANT: 'Intervenant',
      UTILISATEUR_PRIVILEGIE: 'Utilisateur privilégié',
      ADMINISTRATEUR: 'Administrateur',
    }
    return labels[role] || role
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!profileData) {
    return (
      <Alert
        message="Erreur de chargement"
        description="Impossible de charger les informations de profil."
        type="error"
        showIcon
      />
    )
  }

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={2} style={{ margin: 0 }}>
            Mon Profil
          </Title>
          <Text type="secondary">
            Consultez et modifiez vos informations personnelles
          </Text>
        </Col>
        <Col>
          <Space>
            <Button
              icon={<LockOutlined />}
              onClick={() => setPasswordModalVisible(true)}
            >
              Changer mot de passe
            </Button>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={handleEditProfile}
            >
              Modifier le profil
            </Button>
          </Space>
        </Col>
      </Row>

      <Row gutter={24}>
        {/* Carte principale avec avatar et informations */}
        <Col xs={24} lg={8}>
          <Card style={{ textAlign: 'center', height: 'fit-content' }}>
            <Avatar
              size={120}
              icon={<UserOutlined />}
              style={{
                backgroundColor: '#1890ff',
                marginBottom: 16,
              }}
            />
            <Title level={3} style={{ marginBottom: 8 }}>
              {profileData.prenom} {profileData.nom}
            </Title>
            <Tag
              color={getRoleColor(profileData.role)}
              style={{
                marginBottom: 16,
                fontSize: '14px',
                padding: '4px 12px',
              }}
            >
              {getRoleLabel(profileData.role)}
            </Tag>
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">
                <MailOutlined style={{ marginRight: 8 }} />
                {profileData.email}
              </Text>
            </div>
            <div>
              <Text type={profileData.actif ? 'success' : 'danger'}>
                Statut: {profileData.actif ? 'Actif' : 'Inactif'}
              </Text>
            </div>
          </Card>
        </Col>

        {/* Informations détaillées */}
        <Col xs={24} lg={16}>
          <Card title="Informations personnelles" style={{ marginBottom: 24 }}>
            <Descriptions bordered column={2} size="middle">
              <Descriptions.Item
                label={
                  <>
                    <UserOutlined style={{ marginRight: 8 }} />
                    Nom
                  </>
                }
              >
                {profileData.nom}
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <>
                    <UserOutlined style={{ marginRight: 8 }} />
                    Prénom
                  </>
                }
              >
                {profileData.prenom}
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <>
                    <MailOutlined style={{ marginRight: 8 }} />
                    Email
                  </>
                }
                span={2}
              >
                {profileData.email}
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <>
                    <IdcardOutlined style={{ marginRight: 8 }} />
                    Rôle
                  </>
                }
              >
                <Tag color={getRoleColor(profileData.role)}>
                  {getRoleLabel(profileData.role)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <>
                    <CalendarOutlined style={{ marginRight: 8 }} />
                    Membre depuis
                  </>
                }
              >
                {new Date(profileData.dateCreation).toLocaleDateString(
                  'fr-FR',
                  {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  },
                )}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="Informations de contact" style={{ marginBottom: 24 }}>
            <Descriptions bordered column={2} size="middle">
              <Descriptions.Item
                label={
                  <>
                    <PhoneOutlined style={{ marginRight: 8 }} />
                    Numéro de poste
                  </>
                }
              >
                {profileData.numeroPoste || 'Non renseigné'}
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <>
                    <PhoneOutlined style={{ marginRight: 8 }} />
                    Téléphone
                  </>
                }
              >
                {profileData.numeroTelephone || 'Non renseigné'}
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <>
                    <HomeOutlined style={{ marginRight: 8 }} />
                    Étage
                  </>
                }
                span={2}
              >
                {profileData.etage !== null
                  ? `Étage ${profileData.etage}`
                  : 'Non renseigné'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="Affectation organisationnelle">
            <Descriptions bordered column={1} size="middle">
              <Descriptions.Item
                label={
                  <>
                    <ApartmentOutlined style={{ marginRight: 8 }} />
                    Direction d'entreprise
                  </>
                }
              >
                <div>
                  <Text strong>
                    {profileData.directionEntreprise?.nomDirection}
                  </Text>
                  {profileData.directionEntreprise?.description && (
                    <div style={{ marginTop: 4 }}>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {profileData.directionEntreprise.description}
                      </Text>
                    </div>
                  )}
                  {profileData.directionEntreprise?.chefDirection && (
                    <div style={{ marginTop: 4 }}>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        <TeamOutlined style={{ marginRight: 4 }} />
                        Chef: {profileData.directionEntreprise.chefDirection}
                      </Text>
                    </div>
                  )}
                  {profileData.directionEntreprise?.localisation && (
                    <div style={{ marginTop: 4 }}>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        <HomeOutlined style={{ marginRight: 4 }} />
                        {profileData.directionEntreprise.localisation}
                      </Text>
                    </div>
                  )}
                </div>
              </Descriptions.Item>

              {profileData.departementInformatique && (
                <Descriptions.Item
                  label={
                    <>
                      <ApartmentOutlined style={{ marginRight: 8 }} />
                      Département informatique
                    </>
                  }
                >
                  <div>
                    <Text strong>
                      {profileData.departementInformatique.nomDepartement}
                    </Text>
                    {profileData.departementInformatique.description && (
                      <div style={{ marginTop: 4 }}>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {profileData.departementInformatique.description}
                        </Text>
                      </div>
                    )}
                    {profileData.departementInformatique.specialite && (
                      <div style={{ marginTop: 4 }}>
                        <Tag color="blue" size="small">
                          {profileData.departementInformatique.specialite}
                        </Tag>
                      </div>
                    )}
                  </div>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>
      </Row>

      {/* Modal Modifier Profil */}
      <Modal
        title="Modifier mon profil"
        open={editModalVisible}
        onOk={handleUpdateProfile}
        onCancel={handleEditModalCancel}
        okText="Sauvegarder"
        cancelText="Annuler"
        width={600}
      >
        <Form form={form} layout="vertical" preserve={false}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="nom"
                label="Nom"
                rules={[
                  { required: true, message: 'Le nom est requis' },
                  {
                    min: 2,
                    message: 'Le nom doit contenir au moins 2 caractères',
                  },
                ]}
              >
                <Input prefix={<UserOutlined />} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="prenom"
                label="Prénom"
                rules={[
                  { required: true, message: 'Le prénom est requis' },
                  {
                    min: 2,
                    message: 'Le prénom doit contenir au moins 2 caractères',
                  },
                ]}
              >
                <Input prefix={<UserOutlined />} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "L'email est requis" },
              { type: 'email', message: "Format d'email invalide" },
            ]}
          >
            <Input prefix={<MailOutlined />} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="numeroPoste" label="Numéro de poste">
                <Input prefix={<PhoneOutlined />} placeholder="Ex: 1234" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="numeroTelephone"
                label="Téléphone"
                rules={[
                  {
                    pattern: /^\d{4}$/,
                    message: 'Le téléphone doit contenir exactement 4 chiffres',
                  },
                ]}
              >
                <Input prefix={<PhoneOutlined />} placeholder="Ex: 1234" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="etage"
            label="Étage"
            rules={[
              {
                pattern: /^\d+$/,
                message: "L'étage doit être un nombre",
              },
            ]}
          >
            <Input prefix={<HomeOutlined />} placeholder="Ex: 2" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Changer Mot de Passe */}
      <Modal
        title="Changer le mot de passe"
        open={passwordModalVisible}
        onOk={handleChangePassword}
        onCancel={handlePasswordModalCancel}
        okText="Modifier"
        cancelText="Annuler"
        width={500}
      >
        <Form form={passwordForm} layout="vertical" preserve={false}>
          <Form.Item
            name="currentPassword"
            label="Mot de passe actuel"
            rules={[
              { required: true, message: 'Le mot de passe actuel est requis' },
            ]}
          >
            <Password prefix={<LockOutlined />} />
          </Form.Item>

          <Form.Item
            name="newPassword"
            label="Nouveau mot de passe"
            rules={[
              { required: true, message: 'Le nouveau mot de passe est requis' },
              {
                min: 6,
                message: 'Le mot de passe doit contenir au moins 6 caractères',
              },
            ]}
          >
            <Password prefix={<LockOutlined />} />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Confirmer le nouveau mot de passe"
            rules={[
              { required: true, message: 'Veuillez confirmer le mot de passe' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(
                    new Error('Les mots de passe ne correspondent pas'),
                  )
                },
              }),
            ]}
          >
            <Password prefix={<LockOutlined />} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Profile
