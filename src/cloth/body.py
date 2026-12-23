"""The tailor's dummy: shape as a distance field (for the simulator) and as a mesh (for the picture). cm, y up, +z to the viewer."""
import numpy as np
from scipy.interpolate import PchipInterpolator as P
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
# height, half width, front depth, back depth
T=np.array([(-24,15.0,9.6,10.6),(-14,16.6,10.4,12.0),(-4,17.4,11.0,12.8),(4,17.2,11.2,12.2),(12,16.2,11.0,10.4),(20,15.3,10.6,9.2),(28,15.9,11.0,9.6),(36,17.2,11.8,10.8),(43,18.6,12.1,11.4),(48,19.6,11.4,11.4),(52,20.2,9.8,10.8),(55,19.6,8.2,9.8),(57.5,17.0,6.9,8.7),(59.5,13.7,6.6,8.2),(61.2,10.8,6.5,7.6),(63,8.5,6.5,7.0),(65,7.2,6.5,6.6),(68,6.6,6.5,6.3),(72,6.3,6.5,6.1),(76,6.3,6.5,6.1)])
f=[P(T[:,0],T[:,k]) for k in (1,2,3)]
S=.8; O=np.array([-34.,-34.,-26.],np.float32); N=np.array([86,140,66])
def field(cut=None):
    g=[O[k]+S*np.arange(N[k]) for k in range(3)]; X,Y,Z=np.meshgrid(*g,indexing='ij'); y=np.clip(Y,-24,76)
    a,fr,ba=[q(y) for q in f]; lean=np.where(Y>58,(Y-58)*.06,0); z=Z-lean; d=np.where(z>0,fr,ba); e=2.25
    r=((np.abs(X)/a)**e+(np.abs(z)/d)**e)**(1/e); F=(r-1)*np.minimum(a,d); F=np.maximum(F,np.maximum(Y-74.5,-22-Y))
    if cut: F=np.maximum(F,np.abs(X)-cut)
    return gaussian_filter(F,1.0)
def exact(F): # true distance from the surface
    v,t,_,_=marching_cubes(F,0,spacing=(S,)*3); v=v+O; tri=v[t]; pts=np.concatenate([v,tri.mean(1),(tri[:,0]+tri[:,1])/2,(tri[:,1]+tri[:,2])/2,(tri[:,2]+tri[:,0])/2])
    g=np.stack(np.meshgrid(*[O[k]+S*np.arange(N[k]) for k in range(3)],indexing='ij'),-1).reshape(-1,3); d,_=cKDTree(pts).query(g,workers=2); return (d.reshape(N)*np.sign(F)).astype(np.float32)
if __name__=='__main__':
    F=field(); G=exact(F); np.savez('body.npz',G=G,O=O,N=N.astype(np.int32),S=S); H=field(cut=18.9); v,t,_,_=marching_cubes(H,0,spacing=(S,)*3); np.savez('form.npz',v=(v+O).astype(np.float32),t=t.astype(np.int32)); print(G.shape,len(v),len(t))
    c=[ (y,2*np.pi*np.sqrt((f[0](y)**2+((f[1](y)+f[2](y))/2)**2)/2)) for y in (4,20,43)]; print('hip waist chest',[round(float(x[1])) for x in c])
