import requests
import sys
import json
from datetime import datetime

class SalesFunnelAPITester:
    def __init__(self, base_url="https://visual-pipeline-4.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_opportunity_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, list):
                        print(f"   Response: List with {len(response_data)} items")
                    elif isinstance(response_data, dict):
                        print(f"   Response keys: {list(response_data.keys())}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_basic_endpoints(self):
        """Test basic API endpoints"""
        print("\n=== TESTING BASIC ENDPOINTS ===")
        
        # Test root endpoint
        self.run_test("API Root", "GET", "", 200)
        
        # Test reference data endpoints
        success, phases = self.run_test("Get Phases", "GET", "phases", 200)
        if success and phases:
            print(f"   Found {len(phases)} phases")
            
        success, origins = self.run_test("Get Origins", "GET", "origins", 200)
        if success and origins:
            print(f"   Found {len(origins)} origins")
            
        success, categories = self.run_test("Get Categories", "GET", "categories", 200)
        if success and categories:
            print(f"   Found {len(categories)} categories")
            
        success, agents = self.run_test("Get Agents", "GET", "agents", 200)
        if success and agents:
            print(f"   Found {len(agents)} agents")

    def test_opportunities_crud(self):
        """Test opportunities CRUD operations"""
        print("\n=== TESTING OPPORTUNITIES CRUD ===")
        
        # Test GET all opportunities
        success, opportunities = self.run_test("Get All Opportunities", "GET", "opportunities", 200)
        if success:
            print(f"   Found {len(opportunities)} opportunities")
        
        # Test CREATE opportunity
        test_opportunity = {
            "cod_pi": "TEST001",
            "no_formulario": "999",
            "cl_rp": "TEST001-1",
            "nombre_oportunidad": "Test Company API",
            "agente_ventas": "Ana García",
            "fase_venta": 1,
            "probabilidad": 25,
            "origen": "MKT",
            "categoria": "Nueva",
            "ano": 2025,
            "mes": 1,
            "unidades_previstas": 10,
            "forecast": True,
            "precio": 1000.0,
            "total_equipo": 5000.0,
            "total_ingreso": 15000.0,
            "estado": "NUEVO",
            "plan": "PLAN-TEST",
            "notas": "Test opportunity created by API test"
        }
        
        success, created_opp = self.run_test("Create Opportunity", "POST", "opportunities", 200, test_opportunity)
        if success and created_opp:
            self.created_opportunity_id = created_opp.get('id')
            print(f"   Created opportunity with ID: {self.created_opportunity_id}")
        
        # Test GET single opportunity
        if self.created_opportunity_id:
            success, single_opp = self.run_test("Get Single Opportunity", "GET", f"opportunities/{self.created_opportunity_id}", 200)
            if success:
                print(f"   Retrieved opportunity: {single_opp.get('nombre_oportunidad')}")
        
        # Test UPDATE opportunity
        if self.created_opportunity_id:
            update_data = {
                "nombre_oportunidad": "Updated Test Company API",
                "probabilidad": 50,
                "fase_venta": 2
            }
            success, updated_opp = self.run_test("Update Opportunity", "PUT", f"opportunities/{self.created_opportunity_id}", 200, update_data)
            if success:
                print(f"   Updated opportunity name: {updated_opp.get('nombre_oportunidad')}")
        
        # Test PATCH phase update (for Kanban drag & drop)
        if self.created_opportunity_id:
            phase_data = {"fase_venta": 3}
            success, phase_updated = self.run_test("Update Opportunity Phase", "PATCH", f"opportunities/{self.created_opportunity_id}/phase", 200, phase_data)
            if success:
                print(f"   Updated phase to: {phase_updated.get('fase_venta')}")

    def test_dashboard_stats(self):
        """Test dashboard statistics endpoint"""
        print("\n=== TESTING DASHBOARD STATS ===")
        
        success, stats = self.run_test("Get Dashboard Stats", "GET", "stats/dashboard", 200)
        if success and stats:
            totals = stats.get('totals', {})
            print(f"   Total opportunities: {totals.get('total_opportunities', 0)}")
            print(f"   Total value: Q{totals.get('total_value', 0):,.2f}")
            print(f"   Conversion rate: {totals.get('conversion_rate', 0)}%")
            print(f"   Active agents: {totals.get('active_agents', 0)}")
            
            by_phase = stats.get('by_phase', [])
            print(f"   Phases with data: {len(by_phase)}")
            
            by_agent = stats.get('by_agent', [])
            print(f"   Top agents: {len(by_agent)}")

    def test_webhook_endpoint(self):
        """Test webhook endpoint for Power Automate integration"""
        print("\n=== TESTING WEBHOOK ENDPOINT ===")
        
        webhook_data = {
            "cod_pi": "WEBHOOK001",
            "nombre_oportunidad": "Webhook Test Company",
            "agente_ventas": "Carlos Rodríguez",
            "fase_venta": 1,
            "probabilidad": 15,
            "origen": "WEB",
            "categoria": "Nueva",
            "total_ingreso": 8000.0
        }
        
        success, webhook_opp = self.run_test("Webhook Create Opportunity", "POST", "webhook/opportunity", 200, webhook_data)
        if success and webhook_opp:
            print(f"   Webhook created opportunity: {webhook_opp.get('nombre_oportunidad')}")

    def test_filtering_and_search(self):
        """Test filtering and search functionality"""
        print("\n=== TESTING FILTERING AND SEARCH ===")
        
        # Test filter by agent
        params = {"agente": "Ana García"}
        success, filtered = self.run_test("Filter by Agent", "GET", "opportunities", 200, params=params)
        if success:
            print(f"   Found {len(filtered)} opportunities for Ana García")
        
        # Test filter by phase
        params = {"fase": "1"}
        success, filtered = self.run_test("Filter by Phase", "GET", "opportunities", 200, params=params)
        if success:
            print(f"   Found {len(filtered)} opportunities in phase 1")
        
        # Test filter by origin
        params = {"origen": "MKT"}
        success, filtered = self.run_test("Filter by Origin", "GET", "opportunities", 200, params=params)
        if success:
            print(f"   Found {len(filtered)} opportunities from MKT origin")

    def test_error_handling(self):
        """Test error handling"""
        print("\n=== TESTING ERROR HANDLING ===")
        
        # Test GET non-existent opportunity
        self.run_test("Get Non-existent Opportunity", "GET", "opportunities/non-existent-id", 404)
        
        # Test UPDATE non-existent opportunity
        update_data = {"nombre_oportunidad": "Should not work"}
        self.run_test("Update Non-existent Opportunity", "PUT", "opportunities/non-existent-id", 404, update_data)
        
        # Test DELETE non-existent opportunity
        self.run_test("Delete Non-existent Opportunity", "DELETE", "opportunities/non-existent-id", 404)

    def cleanup(self):
        """Clean up test data"""
        print("\n=== CLEANUP ===")
        
        if self.created_opportunity_id:
            success, _ = self.run_test("Delete Test Opportunity", "DELETE", f"opportunities/{self.created_opportunity_id}", 200)
            if success:
                print(f"   Cleaned up test opportunity: {self.created_opportunity_id}")

def main():
    print("🚀 Starting Sales Funnel API Tests")
    print("=" * 50)
    
    tester = SalesFunnelAPITester()
    
    try:
        # Run all tests
        tester.test_basic_endpoints()
        tester.test_opportunities_crud()
        tester.test_dashboard_stats()
        tester.test_webhook_endpoint()
        tester.test_filtering_and_search()
        tester.test_error_handling()
        
        # Cleanup
        tester.cleanup()
        
        # Print results
        print("\n" + "=" * 50)
        print(f"📊 Tests completed: {tester.tests_passed}/{tester.tests_run}")
        success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
        print(f"📈 Success rate: {success_rate:.1f}%")
        
        if tester.tests_passed == tester.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed")
            return 1
            
    except Exception as e:
        print(f"💥 Test suite failed with error: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())