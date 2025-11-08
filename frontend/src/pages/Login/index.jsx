import React, { useState } from 'react'
import { Form, Input, Button, Card, message, Typography } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { Ticket } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const { Title, Text } = Typography

const Login = () => {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const onFinish = async (values) => {
    setLoading(true)
    try {
      const result = await login(values)
      if (result.success) {
        message.success('Connexion réussie !')
        navigate('/')
      } else {
        message.error(result.error)
      }
    } catch (error) {
      message.error('Erreur de connexion')
      console.log(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #7e8ba3 100%)',
        padding: '20px',
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: 450,
          boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
          borderRadius: '16px',
          overflow: 'hidden',
        }}
        variant="borderless"
      >
        {/* En-tête avec logo et titre */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div
            style={{
              width: 80,
              height: 80,
              margin: '0 auto 20px',
              background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(30, 60, 114, 0.3)',
            }}
          >
            <Ticket size={48} color="#fff" />
          </div>
          <Title level={2} style={{ margin: '0 0 8px 0', color: '#1e3c72' }}>
            Help Desk
          </Title>
          <Text type="secondary" style={{ fontSize: '15px' }}>
            Système de gestion des tickets
          </Text>
        </div>

        {/* Formulaire */}
        <Form
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          size="large"
          layout="vertical"
        >
          <Form.Item
            label="Adresse email"
            name="email"
            rules={[
              { required: true, message: 'Veuillez saisir votre email' },
              { type: 'email', message: 'Format email invalide' },
            ]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#7e8ba3' }} />}
              placeholder="exemple@helpdesk.com"
              style={{
                borderRadius: '8px',
                padding: '10px 12px',
              }}
            />
          </Form.Item>

          <Form.Item
            label="Mot de passe"
            name="motDePasse"
            rules={[
              {
                required: true,
                message: 'Veuillez saisir votre mot de passe',
              },
              {
                min: 6,
                message: 'Le mot de passe est trop court',
              },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#7e8ba3' }} />}
              placeholder="Votre mot de passe"
              style={{
                borderRadius: '8px',
                padding: '10px 12px',
              }}
            />
          </Form.Item>

          <Form.Item style={{ marginTop: '32px', marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{
                height: '50px',
                fontSize: '16px',
                fontWeight: '600',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                border: 'none',
                boxShadow: '0 4px 12px rgba(30, 60, 114, 0.3)',
              }}
            >
              Se connecter
            </Button>
          </Form.Item>
        </Form>

        {/* Pied de page */}
        <div
          style={{
            textAlign: 'center',
            marginTop: '24px',
            paddingTop: '20px',
            borderTop: '1px solid #f0f0f0',
          }}
        >
          <Text type="secondary" style={{ fontSize: '13px' }}>
            Division Production - Sonatrach
          </Text>
        </div>
      </Card>
    </div>
  )
}

export default Login
